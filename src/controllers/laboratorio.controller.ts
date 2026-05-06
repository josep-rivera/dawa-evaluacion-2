import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma";
import { handlePrismaError } from "../lib/prismaError";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getAll: RequestHandler = async (_req, res) => {
  try {
    const laboratorios = await prisma.laboratorio.findMany({
      orderBy: { CodLab: "asc" },
    });
    res.json(laboratorios);
  } catch (err) {
    handlePrismaError(err, res);
  }
};

export const getById: RequestHandler = async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }
  try {
    const laboratorio = await prisma.laboratorio.findUnique({
      where: { CodLab: id },
    });
    if (!laboratorio) {
      res.status(404).json({ error: "Laboratorio no encontrado" });
      return;
    }
    res.json(laboratorio);
  } catch (err) {
    handlePrismaError(err, res);
  }
};

export const create: RequestHandler = async (req, res) => {
  const { razonSocial, direccion, telefono, email, contacto } = req.body as {
    razonSocial?: string;
    direccion?: string;
    telefono?: string;
    email?: string;
    contacto?: string;
  };

  const missing: string[] = [];
  if (!razonSocial) missing.push("razonSocial");
  if (!direccion) missing.push("direccion");
  if (!telefono) missing.push("telefono");
  if (!email) missing.push("email");
  if (!contacto) missing.push("contacto");

  if (missing.length > 0) {
    res.status(400).json({ error: `Campos requeridos faltantes: ${missing.join(", ")}` });
    return;
  }

  if (!EMAIL_REGEX.test(email!)) {
    res.status(400).json({ error: "Email no válido" });
    return;
  }

  try {
    const laboratorio = await prisma.laboratorio.create({
      data: { razonSocial: razonSocial!, direccion: direccion!, telefono: telefono!, email: email!, contacto: contacto! },
    });
    res.status(201).json(laboratorio);
  } catch (err) {
    handlePrismaError(err, res);
  }
};

export const update: RequestHandler = async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const { razonSocial, direccion, telefono, email, contacto } = req.body as {
    razonSocial?: string;
    direccion?: string;
    telefono?: string;
    email?: string;
    contacto?: string;
  };

  if (email !== undefined && !EMAIL_REGEX.test(email)) {
    res.status(400).json({ error: "Email no válido" });
    return;
  }

  try {
    const laboratorio = await prisma.laboratorio.update({
      where: { CodLab: id },
      data: {
        ...(razonSocial !== undefined && { razonSocial }),
        ...(direccion !== undefined && { direccion }),
        ...(telefono !== undefined && { telefono }),
        ...(email !== undefined && { email }),
        ...(contacto !== undefined && { contacto }),
      },
    });
    res.json(laboratorio);
  } catch (err) {
    handlePrismaError(err, res);
  }
};

export const remove: RequestHandler = async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }
  try {
    await prisma.laboratorio.delete({ where: { CodLab: id } });
    res.json({ message: "Laboratorio eliminado correctamente" });
  } catch (err) {
    handlePrismaError(err, res);
  }
};
