import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import crypto from "node:crypto";

export const signAccessToken = (userId) =>
  jwt.sign({ sub: userId }, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpires,
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtAccessSecret);

export const generateRefreshToken = () =>
  crypto.randomBytes(64).toString("hex");

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");
