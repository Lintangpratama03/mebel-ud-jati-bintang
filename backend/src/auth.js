import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { fail } from "./utils.js";
import { query } from "./db.js";

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password, hashed) {
  return bcrypt.compare(password, hashed);
}

export function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      phone: user.phone,
      name: user.name,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export async function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return fail(res, 401, "Anda harus login terlebih dahulu.");
  }

  try {
    const token = header.replace("Bearer ", "");
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const result = await query(
      "select id, role, name, phone, address, district, regency, province from users where id = $1 and is_active = true",
      [payload.id]
    );

    if (!result.rows[0]) {
      return fail(res, 401, "User tidak ditemukan.");
    }

    req.user = result.rows[0];
    next();
  } catch {
    return fail(res, 401, "Token tidak valid.");
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") {
    return fail(res, 403, "Akses admin diperlukan.");
  }
  next();
}

