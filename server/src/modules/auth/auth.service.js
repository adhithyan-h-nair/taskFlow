import bcrypt from "bcrypt";
import { User } from "../users/users.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { signAccessToken } from "../../utils/tokens.js";

const toPublicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatarUrl: user.avatarUrl,
});

export async function registerUser(name, email, password) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "Email already in use", "EMAIL_TAKEN");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  return {
    user: toPublicUser(user),
    accessToken: signAccessToken(user._id.toString()),
  };
}

export async function loginUser({email, password}){
    const user = await User.findOne({email}).select('+passwordHash');
    const passwordOk = user && (await bcrypt.compare(password, user.passwordHash));
    if(!passwordOk){
        throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
    }
    return {
        user: toPublicUser(user),
        accessToken: signAccessToken(user._id.toString())
    }
}