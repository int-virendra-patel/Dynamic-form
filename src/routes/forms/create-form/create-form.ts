import express, { NextFunction, Request, Response } from "express";
import {
  isAuthenticated,
  responseHandler,
  validateRequest,
} from "../../../middleware";
import { createFormValidation } from "./create-form.validation";
import { Form } from "../../../models";
import {
  InternalServerError,
  logger,
  AuthenticationError,
} from "../../../utils";
import { Database } from "../../../config";

const router = express.Router();

router.post(
  "/forms",
  responseHandler,
  isAuthenticated,
  createFormValidation,
  validateRequest,
  async (req: Request, res: Response, next: NextFunction) => {
    let transaction;
    try {
      if (!req.currentUser) {
        throw new AuthenticationError("User not authenticated");
      }
      const { title, description } = req.body;
      const currentUser = req.currentUser;

      transaction = await Database.beginTransaction();

      const form = await Form.create(
        {
          title,
          description: description ?? null,
        },
        currentUser.id,
        transaction,
      );
      if (!form) {
        throw new InternalServerError("Failed to create form.");
      }

      await Database.commitTransaction(transaction);

      const formResponse = {
        id: form.id,
        title: form.title,
        description: form.description,
        createdBy: form.created_by,
        isActive: form.is_active,
        createdAt: form.created_at,
        updatedAt: form.updated_at,
      };

      res.sendResponse(
        {
          message: "Form created successfully",
          form: formResponse,
        },
        201,
      );
    } catch (error: any) {
      if (transaction) {
        await Database.rollbackTransaction(transaction);
      }
      logger.error({
        message: `Create form error: ${error.message}`,
        userId: req.currentUser?.id,
        error: error.stack,
      });
      next(error);
    }
  },
);

export { router as createFormRouter };
