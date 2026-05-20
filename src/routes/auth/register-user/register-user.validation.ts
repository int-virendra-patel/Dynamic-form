import { ExpressValidatorWrapper } from "../../../utils";

export const registerUserValidation = [
    ...ExpressValidatorWrapper.stringValidator([
        {
            name: "name",
            mandatory: true,
            minLength: 2,
            maxLength: 255,
            message: "Name must be a string between 2 and 255 characters."
        },
        {
            name: "password",
            mandatory: true,
            minLength: 8,
            maxLength: 255,
            message: "Password must be a string between 8 and 255 characters."
        },
        {
            name: "role",
            nullable: true,
            minLength: 1,
            maxLength: 50,
            message: "Role must be a valid user role.",
        }
    ]),
    ...ExpressValidatorWrapper.emailValidator([
        {
            name:"email",
            mandatory:true,
            minLength: 5,
            maxLength: 255,
            message: "Email must be a valid email address."
        }
    ])
]