import express, { NextFunction, Request, Response } from "express";
import { updateFormValidation } from "./update-form.validation";
import {
  isAuthenticated,
  responseHandler,
  validateRequest,
} from "../../../middleware";
import { Form } from "../../../models";
import {
  AppError,
  AuthenticationError,
  InternalServerError,
  logger,
} from "../../../utils";
import {UpdateFormDTO } from "../../../interfaces";
import { Database } from "../../../config";

const router = express.Router();

router.put(
  "/forms/:id",
  responseHandler,
  isAuthenticated,
  updateFormValidation,
  validateRequest,
  async (req: Request, res: Response, next: NextFunction) => {
    let transaction;
    try {
      if (!req.currentUser) {
        throw new AuthenticationError("user not authenticated");
      }

      const { id } = req.params;
      const { title, description } = req.body as UpdateFormDTO;
      const currentUser = req.currentUser;

      if (!title && description === undefined) {
        throw new InternalServerError(
          "At least one of title or description must be provided",
        );
      }

      const existingForm = await Form.findById(id as string);
      if (!existingForm) {
        throw new AppError("Form not found", 404);
      }

      transaction = await Database.beginTransaction();

      const updateData: Partial<UpdateFormDTO> = {};
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;

      const updatedForm = await Form.updateById(
        id as string,
        updateData,
        transaction,
      );

      if (!updatedForm) {
        throw new InternalServerError("Failed to updated Form");
      }
      await Database.commitTransaction(transaction);

      const formResponse = {
        id: updatedForm.id,
        title: updatedForm.title,
        description: updatedForm.description,
        created_at: updatedForm.created_at,
        updated_at: updatedForm.updated_at,
        created_by: updatedForm.created_by,
      };

      res.sendResponse(
        {
          message: "Consumer updated successfully.",
          form: formResponse,
        },
        200
      );
    } catch (error: any) {
      logger.error(`Update form error: ${error.message}`);
      return next(error);
    }
  },
);

export { router as UpdateFormRouter };
