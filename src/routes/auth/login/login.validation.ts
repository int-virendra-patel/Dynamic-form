import { ExpressValidatorWrapper } from "../../../utils";

export const loginValidation = [
	...ExpressValidatorWrapper.emailValidator([
		{
			name: "email",
			mandatory: true,
			minLength: 5,
			maxLength: 255,
			message: "Email must be a valid email address."
		},
	]),
	...ExpressValidatorWrapper.stringValidator([
		{
			name: "password",
			mandatory: true,
			minLength: 8,
			maxLength: 255,
			message: "Password must be a string between 8 and 255 characters."
		}
	])
];