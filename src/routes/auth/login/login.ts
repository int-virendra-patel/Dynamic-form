import express, { NextFunction, Request, Response } from "express";
import { loginValidation } from "./login.validation";
import { responseHandler, validateRequest } from "../../../middleware";
import { Database } from "../../../config";
import { User } from "../../../models";
import { AppError, getToken, InternalServerError, logger, verifyPassword } from "../../../utils";

const router = express.Router();

router.post(
    "/login",
    responseHandler,
    loginValidation,
    validateRequest,
    async (req:Request, res:Response, next:NextFunction) => {
        let transaction;
        try{
            const {email, password} = req.body;

            transaction = await Database.beginTransaction();

            const user = await User.findOne({email});

            if (!user || !user.is_active) {
				throw new AppError("Invalid credentials", 400);
			}

			const isPasswordValid = await verifyPassword(password, user.password);
			if (!isPasswordValid) {
				throw new AppError("Invalid credentials", 400);
			}
            
            const token = getToken({
                userId:user.id,
                email:user.email,
                role:user.role
            });

            res.cookie("token", token, {
                httpOnly:true,
                secure:true,
                sameSite:"lax",
                maxAge: 24 * 60 * 60 * 1000
            })

            const {password: _, ...userReponse} = user

            res.sendResponse(
                {
                    message:"Login successfull",
                    user:userReponse,
                    // token
                },200
            )
        }catch(error:any){
            logger.error({
                message: `Login successfull: ${error.message}`,
                email:req.body?.email,
                error:error.stack,
            });
        }
    }
)

export {router as loginUserRouter}