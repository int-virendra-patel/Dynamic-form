import { ExpressValidatorWrapper } from "../../../utils";

export const createFormValidation = [
  ...ExpressValidatorWrapper.stringValidator([
    {
      name: "title",
      mandatory: true,
      minLength: 3,
      maxLength: 255,
      message: "Title must be a string between 3 and 255 characters.",
    },
    {
      name: "description",
      nullable: true,
      maxLength: 5000,
      message: "Description must not exceed 5000 characters.",
      isHTML: true,
    },
  ]),
];
