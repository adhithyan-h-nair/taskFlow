import { sendSuccess } from "../../utils/apiResponse.js";
import mongoose from "mongoose";

export const getHealth = (req, res) => {
  sendSuccess(res, {
    status: "ok",
    uptime: process.uptime(),
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
};
