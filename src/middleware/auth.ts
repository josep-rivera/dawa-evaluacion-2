import type { RequestHandler } from "express";
import type { Rol } from "@prisma/client";
import { validateToken } from "../lib/jwt";

export const verifyToken: RequestHandler = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Token requerido" });
    return;
  }
  try {
    const token = header.slice(7);
    const payload = await validateToken(token);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido o expirado" });
  }
};

export const authorize =
  (...roles: Rol[]): RequestHandler =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.rol)) {
      res.status(403).json({ error: "No tienes permisos para esta acción" });
      return;
    }
    next();
  };
