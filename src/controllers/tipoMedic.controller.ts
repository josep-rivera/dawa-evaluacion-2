import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma";
import { handlePrismaError } from "../lib/prismaError";

export const getAll: RequestHandler = async (_req, res) => {
  try {
    const tipos = await prisma.tipoMedic.findMany({
      orderBy: { CodTipoMed: "asc" },
    });
    res.json(tipos);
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
    const tipo = await prisma.tipoMedic.findUnique({
      where: { CodTipoMed: id },
    });
    if (!tipo) {
      res.status(404).json({ error: "TipoMedic no encontrado" });
      return;
    }
    res.json(tipo);
  } catch (err) {
    handlePrismaError(err, res);
  }
};

export const create: RequestHandler = async (req, res) => {
  const { descripcion } = req.body as { descripcion?: string };

  if (!descripcion) {
    res.status(400).json({ error: "Campos requeridos faltantes: descripcion" });
    return;
  }

  try {
    const tipo = await prisma.tipoMedic.create({
      data: { descripcion },
    });
    res.status(201).json(tipo);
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

  const { descripcion } = req.body as { descripcion?: string };

  try {
    const tipo = await prisma.tipoMedic.update({
      where: { CodTipoMed: id },
      data: {
        ...(descripcion !== undefined && { descripcion }),
      },
    });
    res.json(tipo);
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
    await prisma.tipoMedic.delete({ where: { CodTipoMed: id } });
    res.json({ message: "TipoMedic eliminado correctamente" });
  } catch (err) {
    handlePrismaError(err, res);
  }
};
