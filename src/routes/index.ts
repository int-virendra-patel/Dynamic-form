import express from "express";
import {registerUserRouter} from "./auth/register-user/register-user"
import { loginUserRouter } from "./auth/login/login";
import { createFormRouter } from "./forms/create-form/create-form";
import { getFormsRouter } from "./forms/get-forms/get-forms";
import { UpdateFormRouter } from "./forms/update-forms/update-from";

const router = express.Router();

router.use(registerUserRouter);
router.use(loginUserRouter);
router.use(createFormRouter);
router.use(getFormsRouter);
router.use(UpdateFormRouter);

export default router;