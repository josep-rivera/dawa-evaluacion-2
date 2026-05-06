import type { RequestHandler } from "express";
import { SituacionCompra } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { handlePrismaError } from "../lib/prismaError";

const ORDEN_INCLUDE = {
  laboratorio: { select: { CodLab: true, razonSocial: true } },
  detalles: {
    include: {
      medicamento: { select: { CodMedicamento: true, descripcionMed: true } },
    },
  },
};

interface DetalleInput {
  CodMedicamento?: number;
  descripcion?: string;
  cantidad?: number;
  precio?: number;
}

export const getAll: RequestHandler = async (_req, res) => {
  try {
    const ordenes = await prisma.ordenCompra.findMany({
      include: ORDEN_INCLUDE,
      orderBy: { NroOrdenC: "desc" },
    });
    res.json(ordenes);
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
    const orden = await prisma.ordenCompra.findUnique({
      where: { NroOrdenC: id },
      include: ORDEN_INCLUDE,
    });
    if (!orden) {
      res.status(404).json({ error: "Orden de compra no encontrada" });
      return;
    }
    res.json(orden);
  } catch (err) {
    handlePrismaError(err, res);
  }
};

export const create: RequestHandler = async (req, res) => {
  const { fechaEmision, NrofacturaProv, CodLab, detalles } = req.body as {
    fechaEmision?: string;
    NrofacturaProv?: string;
    CodLab?: number;
    detalles?: DetalleInput[];
  };

  const missing: string[] = [];
  if (!fechaEmision) missing.push("fechaEmision");
  if (!NrofacturaProv) missing.push("NrofacturaProv");
  if (!CodLab) missing.push("CodLab");
  if (!detalles) missing.push("detalles");

  if (missing.length > 0) {
    res.status(400).json({ error: `Campos requeridos faltantes: ${missing.join(", ")}` });
    return;
  }

  if (!Array.isArray(detalles) || detalles.length === 0) {
    res.status(400).json({ error: "detalles no puede estar vacío" });
    return;
  }

  // Validate each detalle
  for (const d of detalles) {
    if (!d.CodMedicamento || !d.descripcion || d.cantidad === undefined || d.precio === undefined) {
      res.status(400).json({ error: "Campos requeridos faltantes en detalle" });
      return;
    }
    if (!Number.isInteger(d.cantidad) || d.cantidad <= 0) {
      res.status(400).json({ error: "Cantidad debe ser un entero positivo" });
      return;
    }
    if (d.precio <= 0) {
      res.status(400).json({ error: "Precio debe ser mayor a 0" });
      return;
    }
  }

  // Validate FK: laboratorio
  const labExists = await prisma.laboratorio.findUnique({ where: { CodLab: CodLab as number } });
  if (!labExists) {
    res.status(404).json({ error: "Laboratorio no encontrado" });
    return;
  }

  // Validate all medicamentos
  for (const d of detalles!) {
    const medExists = await prisma.medicamento.findUnique({
      where: { CodMedicamento: d.CodMedicamento as number },
    });
    if (!medExists) {
      res.status(404).json({ error: `Medicamento CodMedicamento=${d.CodMedicamento} no encontrado` });
      return;
    }
  }

  try {
    // Compute montouni and Total
    const detallesWithMonto = detalles!.map((d) => ({
      ...d,
      montouni: (d.cantidad as number) * (d.precio as number),
    }));
    const total = detallesWithMonto.reduce((sum, d) => sum + d.montouni, 0);

    const orden = await prisma.ordenCompra.create({
      data: {
        fechaEmision: new Date(fechaEmision!),
        NrofacturaProv: NrofacturaProv!,
        CodLab: CodLab as number,
        Total: total,
        Situacion: SituacionCompra.PENDIENTE,
        detalles: {
          create: detallesWithMonto.map((d) => ({
            CodMedicamento: d.CodMedicamento as number,
            descripcion: d.descripcion as string,
            cantidad: d.cantidad as number,
            precio: d.precio as number,
            montouni: d.montouni,
          })),
        },
      },
      include: ORDEN_INCLUDE,
    });
    res.status(201).json(orden);
  } catch (err) {
    handlePrismaError(err, res);
  }
};

export const updateSituacion: RequestHandler = async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const { Situacion } = req.body as { Situacion?: string };

  const validTransitions: SituacionCompra[] = [SituacionCompra.RECIBIDA, SituacionCompra.ANULADA];
  if (!Situacion || !validTransitions.includes(Situacion as SituacionCompra)) {
    res.status(400).json({ error: "Situacion inválida" });
    return;
  }

  try {
    const orden = await prisma.ordenCompra.findUnique({
      where: { NroOrdenC: id },
      include: {
        detalles: true,
      },
    });

    if (!orden) {
      res.status(404).json({ error: "Orden de compra no encontrada" });
      return;
    }

    if (orden.Situacion !== SituacionCompra.PENDIENTE) {
      res.status(400).json({
        error: `Transición no permitida: la orden ya fue ${orden.Situacion}`,
      });
      return;
    }

    let updatedOrden: typeof orden;

    if (Situacion === SituacionCompra.RECIBIDA) {
      // Use $transaction to atomically update situacion and increment stocks
      await prisma.$transaction(async (tx) => {
        updatedOrden = await tx.ordenCompra.update({
          where: { NroOrdenC: id },
          data: { Situacion: SituacionCompra.RECIBIDA },
          include: {
            detalles: true,
          },
        });

        for (const detalle of orden.detalles) {
          await tx.medicamento.update({
            where: { CodMedicamento: detalle.CodMedicamento },
            data: { stock: { increment: detalle.cantidad } },
          });
        }
      });
    } else {
      // ANULADA — just update status
      updatedOrden = await prisma.ordenCompra.update({
        where: { NroOrdenC: id },
        data: { Situacion: SituacionCompra.ANULADA },
        include: {
          detalles: true,
        },
      });
    }

    // Return with full include
    const finalOrden = await prisma.ordenCompra.findUnique({
      where: { NroOrdenC: id },
      include: ORDEN_INCLUDE,
    });

    res.json(finalOrden);
  } catch (err) {
    handlePrismaError(err, res);
  }
};
