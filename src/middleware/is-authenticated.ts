import { Request, Response, NextFunction } from "express";
import { JwtPayload } from "jsonwebtoken";
// import { Database } from "../config";
import { UserRow } from "../interfaces";
import { User } from "../models";
import { AuthenticationError, AuthorizationError, decodeToken, NotFoundError } from "../utils";


export const isAuthenticated = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  // Extract token from Authorization header or cookie
  let token: string | undefined;
  const authHeader = req.headers.authorization; 

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    throw new AuthenticationError("Please login to access the resource");
  }

  // Decode token
  const decoded = await decodeToken(token);
  if (!decoded || typeof decoded === "string") {
    throw new AuthenticationError("Expired or invalid token");
  }

  // Extract userId and deviceId from decoded payload
  const { userId } = decoded as JwtPayload & { userId: string;};
  if (!userId) {
    throw new AuthenticationError("Invalid token payload");
  }

  // Query user from database
  const user = await User.findById(userId) as unknown as UserRow;
  if (!user) {
    throw new NotFoundError("User not found");
  }

  // Attach user data to req.currentUser
  req.currentUser = {
    id: user.id,
    email: user.email,
    name:user.name,
    role: user.role,
  };

  next();
};