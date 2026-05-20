/* eslint-disable @typescript-eslint/no-explicit-any */
import jwt from "jsonwebtoken";
import { JwtPayload } from "../interfaces";
import { logger } from "./logger";

export const getToken = (data: JwtPayload, flag: boolean = false): string => {
	const secret = process.env.JWT_SECRET || "hariom";
	const expiresIn: number = flag
		? Number(process.env.JWT_LONG_EXPIRE!) * 24 * 60 * 60 * 1000
		: Number(process.env.JWT_SHORT_EXPIRE!) * 60 * 60 * 1000;

	if (!secret) {
		throw new Error("JWT_SECRET is not defined");
	}

	const token = jwt.sign(data, secret, { expiresIn });
	return token;
};

export const decodeToken = (token: string): jwt.JwtPayload | string | false => {
	try {
		const secret = process.env.JWT_SECRET;
		if (!secret) {
			throw new Error("JWT_SECRET is not defined");
		}
		const decoded = jwt.verify(token, secret);
		return decoded;
	} catch (error: any) {
		logger.info(`Error while decoding the token: ${error.message}`)
		return false;
	}
};
