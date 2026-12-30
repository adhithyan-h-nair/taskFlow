import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const signAccessToken = (userId) =>
  jwt.sign({ sub: userId }, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpires,
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtAccessSecret);
