import type { RequestHandler } from "express";
import bcrypt from "bcrypt";
import { Rol } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { signToken } from "../lib/jwt";
import { handlePrismaError } from "../lib/prismaError";

const VALID_ROLES = Object.values(Rol);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;

export const register: RequestHandler = async (req, res) => {
  const { nombre, email, password, rol } = req.body as {
    nombre?: string;
    email?: string;
    password?: string;
    rol?: string;
  };

  if (!nombre || !email || !password || !rol) {
    res.status(400).json({ error: "Todos los campos son requeridos" });
    return;
  }

  if (!EMAIL_REGEX.test(email)) {
    res.status(400).json({ error: "Email no válido" });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres" });
    return;
  }

  if (!VALID_ROLES.includes(rol as Rol)) {
    res.status(400).json({ error: "Rol inválido" });
    return;
  }

  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const usuario = await prisma.usuario.create({
      data: {
        nombre,
        email,
        password: hashedPassword,
        rol: rol as Rol,
      },
      select: {
        id_usuario: true,
        nombre: true,
        email: true,
        rol: true,
      },
    });
    res.status(201).json(usuario);
  } catch (err) {
    // Override P2002 with domain-specific message
    const { Prisma } = await import("@prisma/client");
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      res.status(409).json({ error: "El email ya está registrado" });
      return;
    }
    handlePrismaError(err, res);
  }
};

export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ error: "Email y contraseña son requeridos" });
    return;
  }

  try {
    const usuario = await prisma.usuario.findUnique({
      where: { email },
    });

    if (!usuario) {
      res.status(401).json({ error: "Credenciales inválidas" });
      return;
    }

    const passwordMatch = await bcrypt.compare(password, usuario.password);
    if (!passwordMatch) {
      res.status(401).json({ error: "Credenciales inválidas" });
      return;
    }

    const token = await signToken({
      sub: usuario.id_usuario,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    });

    res.status(200).json({
      token,
      usuario: {
        id: usuario.id_usuario,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (err) {
    handlePrismaError(err, res);
  }
};
