import { ExpressValidatorWrapper } from "../../../utils";

export const getFormsValidation = [
  ...ExpressValidatorWrapper.numberValidator([
    {
      name: "page",
      query: true,
      nullable: true,
      min: 1,
      message: "Page must be a positive integer.",
    },
    {
      name: "limit",
      query: true,
      nullable: true,
      min: 1,
      max: 100,
      message: "Limit must be between 1 and 100.",
    },
  ]),

  ...ExpressValidatorWrapper.stringValidator([
    {
      name: "search",
      query: true,
      nullable: true,
      minLength: 1,
      maxLength: 255,
      message: "Search must be between 1 and 255 characters.",
    },
    {
      name: "sortBy",
      query: true,
      nullable: true,
      message: "SortBy must be a valid field name.",
    },
    {
      name: "sortOrder",
      query: true,
      nullable: true,
      message: "SortOrder must be ASC or DESC.",
    },
    {
      name: "isActive",
      query: true,
      nullable: true,
      message: "IsActive must be true or false.",
    },
  ]),

  ...ExpressValidatorWrapper.uuidValidator([
    {
      name: "createdBy",
      query: true,
      nullable: true,
      message: "CreatedBy must be a valid UUID.",
    },
  ]),
];
