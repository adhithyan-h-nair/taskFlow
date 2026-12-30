import { z } from "zod";

export const registrationSchema = z.object({
  name: z.string().trim().min(2).max(72),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1)
})