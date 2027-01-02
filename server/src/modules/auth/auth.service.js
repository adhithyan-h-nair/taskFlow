import bcrypt from "bcryptjs";
import { User } from "../users/user.model.js";
import { ApiError } from "../../utils/ApiError.js";
import {
  generateRefreshToken,
  hashToken,
  signAccessToken,
} from "../../utils/tokens.js";
import { RefreshToken } from "./refreshToken.model.js";
import { env } from "../../config/env.js";

const toPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatarUrl: user.avatarUrl,
});

async function createRefreshToken(userId, family, meta) {
  const token = generateRefreshToken();
  await RefreshToken.create({
    userId,
    tokenHash: hashToken(token),
    family,
    expiresAt: new Date(
      Date.now() + env.refreshTokenDays * 24 * 60 * 60 * 1000,
    ),
    userAgent: meta.userAgent,
    ip: meta.ip,
  });
  return token;
}

async function startSession(user, meta) {
  const refreshToken = await createRefreshToken(
    user._id,
    crypto.randomUUID(),
    meta,
  );
  return {
    user: toPublicUser(user),
    accessToken: signAccessToken(user._id.toString()),
    refreshToken,
  };
}

export async function registerUser({ name, email, password }, meta) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "Email already in use", "EMAIL_TAKEN");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });

  return startSession(user, meta)
}

export async function loginUser({ email, password, }, meta) {
  const user = await User.findOne({ email }).select("+passwordHash");
  const passwordOk =
    user && (await bcrypt.compare(password, user.passwordHash));

  if (!passwordOk) {
    throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  return startSession(user, meta);
}

export async function refreshSession(rawToken, meta) {
  if (!rawToken) {
    throw new ApiError(401, 'Refresh token missing', 'NO_REFRESH_TOKEN');
  }

  const tokenHash = hashToken(rawToken);

  // Atomically claim the token: only one request can revoke it successfully.
  const stored = await RefreshToken.findOneAndUpdate(
    { tokenHash, revokedAt: null, expiresAt: { $gt: new Date() } },
    { revokedAt: new Date() }
  );

  if (!stored) {
    // Why did it fail? If the token existed but was already revoked, it was reused.
    const old = await RefreshToken.findOne({ tokenHash });
    if (old && old.revokedAt) {
      await RefreshToken.updateMany(
        { family: old.family, revokedAt: null },
        { revokedAt: new Date() }
      );
      throw new ApiError(401, 'Refresh token reuse detected', 'REFRESH_REUSE');
    }
    throw new ApiError(401, 'Invalid refresh token', 'INVALID_REFRESH_TOKEN');
  }

  const user = await User.findById(stored.userId);
  if (!user) {
    throw new ApiError(401, 'Invalid refresh token', 'INVALID_REFRESH_TOKEN');
  }

  const refreshToken = await createRefreshToken(user._id, stored.family, meta);
  return {
    user: toPublicUser(user),
    accessToken: signAccessToken(user._id.toString()),
    refreshToken,
  };
}

export async function logoutSession(rawToken) {
  if (!rawToken) return;
  await RefreshToken.updateOne(
    { tokenHash: hashToken(rawToken), revokedAt: null },
    { revokedAt: new Date() }
  );
}

export async function logoutAllSessions(userId) {
  await RefreshToken.updateMany(
    { userId, revokedAt: null },
    { revokedAt: new Date() }
  );
}