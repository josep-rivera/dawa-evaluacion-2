import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma";
import { handlePrismaError } from "../lib/prismaError";

const INCLUDE = {
  tipoMedic: { select: { CodTipoMed: true, descripcion: true } },
  especialidad: { select: { CodEspec: true, descripcionEsp: true } },
};

export const getAll: RequestHandler = async (_req, res) => {
  try {
    const medicamentos = await prisma.medicamento.findMany({
      include: INCLUDE,
      orderBy: { CodMedicamento: "asc" },
    });
    res.json(medicamentos);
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
    const medicamento = await prisma.medicamento.findUnique({
      where: { CodMedicamento: id },
      include: INCLUDE,
    });
    if (!medicamento) {
      res.status(404).json({ error: "Medicamento no encontrado" });
      return;
    }
    res.json(medicamento);
  } catch (err) {
    handlePrismaError(err, res);
  }
};

export const create: RequestHandler = async (req, res) => {
  const {
    descripcionMed,
    fechaFabricacion,
    fechaVencimiento,
    Presentacion,
    stock,
    precioVentaUni,
    precioVentaPres,
    Marca,
    CodTipoMed,
    CodEspec,
  } = req.body as {
    descripcionMed?: string;
    fechaFabricacion?: string;
    fechaVencimiento?: string;
    Presentacion?: string;
    stock?: number;
    precioVentaUni?: number;
    precioVentaPres?: number;
    Marca?: string;
    CodTipoMed?: number;
    CodEspec?: number;
  };

  const missing: string[] = [];
  if (!descripcionMed) missing.push("descripcionMed");
  if (!fechaFabricacion) missing.push("fechaFabricacion");
  if (!fechaVencimiento) missing.push("fechaVencimiento");
  if (!Presentacion) missing.push("Presentacion");
  if (stock === undefined || stock === null) missing.push("stock");
  if (precioVentaUni === undefined || precioVentaUni === null) missing.push("precioVentaUni");
  if (precioVentaPres === undefined || precioVentaPres === null) missing.push("precioVentaPres");
  if (!Marca) missing.push("Marca");
  if (!CodTipoMed) missing.push("CodTipoMed");
  if (!CodEspec) missing.push("CodEspec");

  if (missing.length > 0) {
    res.status(400).json({ error: `Campos requeridos faltantes: ${missing.join(", ")}` });
    return;
  }

  if (!Number.isInteger(stock) || (stock as number) < 0) {
    res.status(400).json({ error: "Stock debe ser un entero no negativo" });
    return;
  }

  if ((precioVentaUni as number) <= 0 || (precioVentaPres as number) <= 0) {
    res.status(400).json({ error: "Precios deben ser mayores a 0" });
    return;
  }

  // Validate FK references
  const [tipoExists, especExists] = await Promise.all([
    prisma.tipoMedic.findUnique({ where: { CodTipoMed: CodTipoMed as number } }),
    prisma.especialidad.findUnique({ where: { CodEspec: CodEspec as number } }),
  ]);

  if (!tipoExists) {
    res.status(404).json({ error: "TipoMedic no encontrado" });
    return;
  }
  if (!especExists) {
    res.status(404).json({ error: "Especialidad no encontrada" });
    return;
  }

  try {
    const medicamento = await prisma.medicamento.create({
      data: {
        descripcionMed: descripcionMed!,
        fechaFabricacion: new Date(fechaFabricacion!),
        fechaVencimiento: new Date(fechaVencimiento!),
        Presentacion: Presentacion!,
        stock: stock as number,
        precioVentaUni: precioVentaUni as number,
        precioVentaPres: precioVentaPres as number,
        Marca: Marca!,
        CodTipoMed: CodTipoMed as number,
        CodEspec: CodEspec as number,
      },
      include: INCLUDE,
    });
    res.status(201).json(medicamento);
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

  const {
    descripcionMed,
    fechaFabricacion,
    fechaVencimiento,
    Presentacion,
    stock,
    precioVentaUni,
    precioVentaPres,
    Marca,
    CodTipoMed,
    CodEspec,
  } = req.body as {
    descripcionMed?: string;
    fechaFabricacion?: string;
    fechaVencimiento?: string;
    Presentacion?: string;
    stock?: number;
    precioVentaUni?: number;
    precioVentaPres?: number;
    Marca?: string;
    CodTipoMed?: number;
    CodEspec?: number;
  };

  if (stock !== undefined && (!Number.isInteger(stock) || stock < 0)) {
    res.status(400).json({ error: "Stock debe ser un entero no negativo" });
    return;
  }

  if (
    (precioVentaUni !== undefined && precioVentaUni <= 0) ||
    (precioVentaPres !== undefined && precioVentaPres <= 0)
  ) {
    res.status(400).json({ error: "Precios deben ser mayores a 0" });
    return;
  }

  // Validate FK if provided
  if (CodTipoMed !== undefined) {
    const tipoExists = await prisma.tipoMedic.findUnique({ where: { CodTipoMed } });
    if (!tipoExists) {
      res.status(404).json({ error: "TipoMedic no encontrado" });
      return;
    }
  }

  if (CodEspec !== undefined) {
    const especExists = await prisma.especialidad.findUnique({ where: { CodEspec } });
    if (!especExists) {
      res.status(404).json({ error: "Especialidad no encontrada" });
      return;
    }
  }

  try {
    const medicamento = await prisma.medicamento.update({
      where: { CodMedicamento: id },
      data: {
        ...(descripcionMed !== undefined && { descripcionMed }),
        ...(fechaFabricacion !== undefined && { fechaFabricacion: new Date(fechaFabricacion) }),
        ...(fechaVencimiento !== undefined && { fechaVencimiento: new Date(fechaVencimiento) }),
        ...(Presentacion !== undefined && { Presentacion }),
        ...(stock !== undefined && { stock }),
        ...(precioVentaUni !== undefined && { precioVentaUni }),
        ...(precioVentaPres !== undefined && { precioVentaPres }),
        ...(Marca !== undefined && { Marca }),
        ...(CodTipoMed !== undefined && { CodTipoMed }),
        ...(CodEspec !== undefined && { CodEspec }),
      },
      include: INCLUDE,
    });
    res.json(medicamento);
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
    await prisma.medicamento.delete({ where: { CodMedicamento: id } });
    res.json({ message: "Medicamento eliminado correctamente" });
  } catch (err) {
    handlePrismaError(err, res);
  }
};
