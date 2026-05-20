import { ExpressValidatorWrapper } from "../../../utils";

export const updateFormValidation = [
  ...ExpressValidatorWrapper.uuidValidator([
    {
      name: "id",
      param: true,
      mandatory: true,
      message: "Form ID must be a valid UUID.",
    },
  ]),
  
  ...ExpressValidatorWrapper.stringValidator([
    {
      name: "title",
      nullable: true,
      minLength: 3,
      maxLength: 255,
      message: "Title must be a string between 3 and 255 characters."
    },
    {
      name: "description",
      nullable: true,
      maxLength: 5000,
      message: "Description must not exceed 5000 characters.",
      isHTML: true // Allow HTML content in description
    }
  ])
];
