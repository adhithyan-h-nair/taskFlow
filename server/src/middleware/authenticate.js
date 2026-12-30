import { User } from "../modules/users/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../utils/tokens.js";

export const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [schema, token] = header.split(" ");
  if (schema !== "Bearer" || !token) {
    throw new ApiError(401, "Authentication required", "UNAUTHENTICATED");
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired token", "INVALID_TOKEN");
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(401, "User no longer exists", "INVALID_TOKEN");
  }

  req.user = user;
  next();
});
