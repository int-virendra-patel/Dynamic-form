import express, { NextFunction, Request, Response } from "express";
import { registerUserValidation } from "./register-user.validation";
import { responseHandler, validateRequest } from "../../../middleware";
import { Database } from "../../../config";
import { User } from "../../../models";
import {
  ConflictError,
  hashPassword,
  InternalServerError,
  logger,
} from "../../../utils";
import { UserRole } from "../../../enums/user-role.enum";

const router = express.Router();

router.post(
  "/register",
  responseHandler,
  registerUserValidation,
  validateRequest,
  async (req: Request, res: Response, next: NextFunction) => {
    let transaction;
    try {
      const { name, email, password } = req.body;

      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        throw new ConflictError(`User already exists with email: ${email}`);
      }

      const hashedPassword = await hashPassword(password);

      transaction = await Database.beginTransaction();

      const user = await User.register(
        {
          name,
          email,
          password: hashedPassword,
          role: UserRole.User,
        },
        transaction,
      );
      if (!user) {
        throw new InternalServerError("Failed to create user");
      }

      await Database.commitTransaction(transaction);

      const { password: _, ...userResponse } = user;

      res.sendResponse(
        {
          message: "User Registerd successfully",
          user: userResponse,
        },
        201,
      );
    } catch (error: any) {
      if (transaction) {
        await Database.rollbackTransaction(transaction);
      }
      logger.error({
        message: `Register user error: ${error.message}`,
        email: req.body?.email,
        error: error.stack,
      });
      next(error);
    }
  },
);

export { router as registerUserRouter };
