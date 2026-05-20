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
  NotFoundError,
  snakeToCamel,
} from "../../../utils";
import { FormRow, UpdateFormDTO } from "../../../interfaces";

const router = express.Router();

router.put(
  "/forms/:id",
  responseHandler,
  isAuthenticated,
  updateFormValidation,
  validateRequest,
  async (req: Request, res: Response, next: NextFunction) => {
    // let transaction;
    try {
      if (!req.currentUser) {
        throw new AuthenticationError("user not authenticated");
      }

      // const { id } = req.params;
      const { title, description } = req.body as UpdateFormDTO;
      const currentUser = req.currentUser;

      if (!title && description === undefined) {
        throw new InternalServerError(
          "At least one of title or description must be provided",
        );
      }

      const existingForm = await Form.findById(req.params.id as string);
      if (!existingForm) {
        throw new AppError("Form not found", 404);
      }

      const fieldsToCompare: Array<keyof FormRow> = ["title", "description"];

      const updateFields = getChangedFields(
        { title, description },
        existingForm,
        fieldsToCompare,
        // currentUser.role === "admin",
      );

      if (Object.keys(updateFields).length === 0) {
        return res.sendResponse(
          {
            data: snakeToCamel(existingForm),
            message: "No changes detected",
          },
          200,
          {
            targetType: "form",
            targetId: existingForm.id,
            action: "update",
          },
        );
      }

      // transaction = await Database.beginTransaction();

      const updateObj = {
        ...updateFields,
      }

      // const updateData: Partial<UpdateFormDTO> = {};
      // if (title !== undefined) updateData.title = title;
      // if (description !== undefined) updateData.description = description;

      const updatedForm = await Form.updateById(
        req.params.id as string,
        updateObj,
        // transaction,
      );

      if (!updatedForm) {
        throw new InternalServerError("Failed to updated Form");
      }
      // await Database.commitTransaction(transaction);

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
          message: "form updated successfully.",
          form: formResponse,
        },
        200,
      );
    } catch (error: any) {
      logger.error(`Update form error: ${error.message}`);
      return next(error);
    }
  },
);


const getChangedFields = (
  newData: Partial<FormRow>,
  existingData: FormRow,
  fields: Array<keyof FormRow>,
  // isAdmin: boolean = false,
): Partial<FormRow> => {
  const changes: Partial<FormRow> = {};
  for (const field of fields) {
    const newValue = newData[field];
    const oldValue = existingData[field];
    if (newValue === undefined) continue;
    
    if (field === "title") {
      if (newValue !== oldValue) {
        changes[field] = newValue as any;
      }
    }
    if (field === "description") {
      if (newValue !== oldValue) {
        changes[field] = newValue as any;
      }
    }
  }
  return changes;
};

export { router as UpdateFormRouter };