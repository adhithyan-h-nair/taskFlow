import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import {
  registerUser,
  loginUser,
  refreshSession,
  logoutSession,
  logoutAllSessions,
} from "./auth.service.js";
import {
  REFRESH_COOKIE,
  setRefreshCookie,
  clearRefreshCookie,
} from "../../utils/cookies.js";

const getMeta = (req) => ({
  userAgent: req.get("user-agent") || null,
  ip: req.ip,
});

export const register = asyncHandler(async (req, res) => {
  const { refreshToken, ...body } = await registerUser(req.body, getMeta(req));
  setRefreshCookie(res, refreshToken);
  sendSuccess(res, body, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { refreshToken, ...body } = await loginUser(req.body, getMeta(req));
  setRefreshCookie(res, refreshToken);
  sendSuccess(res, body, 200);
});

export const getMe = asyncHandler(async (req, res) => {
  sendSuccess(res, {
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      avatarUrl: req.user.avatarUrl,
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  try {
    const { refreshToken, ...body } = await refreshSession(
      req.cookies[REFRESH_COOKIE],
      getMeta(req),
    );
    setRefreshCookie(res, refreshToken);
    sendSuccess(res, body);
  } catch (err) {
    clearRefreshCookie(res);
    throw err;
  }
});

export const logout = asyncHandler(async (req, res) => {
  await logoutSession(req.cookies[REFRESH_COOKIE]);
  clearRefreshCookie(res);
  sendSuccess(res, { message: "Logged out" });
});

export const logoutAll = asyncHandler(async (req, res) => {
  await logoutAllSessions(req.user._id);
  clearRefreshCookie(res);
  sendSuccess(res, { message: "Logged out from all devices" });
});
