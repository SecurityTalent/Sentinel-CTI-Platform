import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { getSettings } from "../config/settings.js";

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

export function createAccessToken(subject, expiresMinutes = 60) {
  const settings = getSettings();
  return jwt.sign({ sub: subject }, settings.jwtSecret, { expiresIn: `${expiresMinutes}m` });
}
