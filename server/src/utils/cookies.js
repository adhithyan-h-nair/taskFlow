import { env } from "../config/env.js";

export const REFRESH_COOKIE = "refreshToken";

const baseOption = () => ({
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: env.nodeEnv === "production" ? "none" : "lax",
  path: "/api/v1/auth",
});

export const setRefreshCookie = (res, token) => {
    res.cookie(REFRESH_COOKIE, token,{
        ...baseOption(),
        maxAge: env.refreshTokenDays * 24 * 60 * 60 * 1000
    });
}

export const clearRefreshCookie = (res) => res.clearCookie(REFRESH_COOKIE, baseOption());