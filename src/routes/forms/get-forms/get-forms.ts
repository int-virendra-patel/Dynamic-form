import express, { NextFunction, Request, Response } from "express";
import { getFormsValidation } from "./get-form.validation";
import {
  isAuthenticated,
  responseHandler,
  validateRequest,
} from "../../../middleware";
import { Form } from "../../../models";
import {
  AppError,
  logger,
  parseQueryParams,
  snakeToCamel,
} from "../../../utils";
import { QueryParams, FormRow } from "../../../interfaces";

const router = express.Router();

router.get(
  "/forms",
  responseHandler,
  isAuthenticated,
  getFormsValidation,
  validateRequest,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const searchableFields = ["title", "description"];
      const queryParams = parseQueryParams(req.query);

      const where: Partial<FormRow> = {};
      if (
        req.currentUser?.role.toLowerCase() !== "super_admin" &&
        req.currentUser?.id
      ) {
        where.created_by = req.currentUser.id;
      }

      const result = await Form.find({
        where,
        queryParams,
        searchableFields
      });

      res.sendResponse(
        {
          data: snakeToCamel(result.data),
          pagination: {
            page: queryParams.page,
            limit: queryParams.limit,
            totalCount: result.totalCount,
            totalPages: Math.ceil(result.totalCount / queryParams.limit!),
          },
          message: result.data.length > 0 ? 'Forms retrieved successfully.' : 'No forms found.',
        },
        200,
        {
          targetType: 'form',
          action: 'GET_ALL_FORMS',
        }
      );
    } catch (error: any) {
            logger.error(`Get all forms error: ${error.message}`);
            return next(error);
        }
  },
);

export { router as getFormsRouter}