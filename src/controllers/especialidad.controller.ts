import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma";
import { handlePrismaError } from "../lib/prismaError";

export const getAll: RequestHandler = async (_req, res) => {
  try {
    const especialidades = await prisma.especialidad.findMany({
      orderBy: { CodEspec: "asc" },
    });
    res.json(especialidades);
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
    const especialidad = await prisma.especialidad.findUnique({
      where: { CodEspec: id },
    });
    if (!especialidad) {
      res.status(404).json({ error: "Especialidad no encontrada" });
      return;
    }
    res.json(especialidad);
  } catch (err) {
    handlePrismaError(err, res);
  }
};

export const create: RequestHandler = async (req, res) => {
  const { descripcionEsp } = req.body as { descripcionEsp?: string };

  if (!descripcionEsp) {
    res.status(400).json({ error: "Campos requeridos faltantes: descripcionEsp" });
    return;
  }

  try {
    const especialidad = await prisma.especialidad.create({
      data: { descripcionEsp },
    });
    res.status(201).json(especialidad);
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

  const { descripcionEsp } = req.body as { descripcionEsp?: string };

  try {
    const especialidad = await prisma.especialidad.update({
      where: { CodEspec: id },
      data: {
        ...(descripcionEsp !== undefined && { descripcionEsp }),
      },
    });
    res.json(especialidad);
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
    await prisma.especialidad.delete({ where: { CodEspec: id } });
    res.json({ message: "Especialidad eliminada correctamente" });
  } catch (err) {
    handlePrismaError(err, res);
  }
};
