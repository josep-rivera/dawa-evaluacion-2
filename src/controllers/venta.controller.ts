import type { RequestHandler } from "express";
import { SituacionVenta } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { handlePrismaError } from "../lib/prismaError";

const ORDEN_INCLUDE = {
  detalles: {
    include: {
      medicamento: {
        select: {
          CodMedicamento: true,
          descripcionMed: true,
          stock: true,
          precioVentaUni: true,
        },
      },
    },
  },
};

interface DetalleInput {
  CodMedicamento?: number;
  descripcionMed?: string;
  cantidadRequerida?: number;
}

export const getAll: RequestHandler = async (_req, res) => {
  try {
    const ordenes = await prisma.ordenVenta.findMany({
      include: ORDEN_INCLUDE,
      orderBy: { NroOrdenVta: "desc" },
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
    const orden = await prisma.ordenVenta.findUnique({
      where: { NroOrdenVta: id },
      include: ORDEN_INCLUDE,
    });
    if (!orden) {
      res.status(404).json({ error: "Orden de venta no encontrada" });
      return;
    }
    res.json(orden);
  } catch (err) {
    handlePrismaError(err, res);
  }
};

export const create: RequestHandler = async (req, res) => {
  const { fechaEmision, Motivo, detalles } = req.body as {
    fechaEmision?: string;
    Motivo?: string;
    detalles?: DetalleInput[];
  };

  const missing: string[] = [];
  if (!fechaEmision) missing.push("fechaEmision");
  if (!Motivo) missing.push("Motivo");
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
    if (!d.CodMedicamento || !d.descripcionMed || d.cantidadRequerida === undefined) {
      res.status(400).json({ error: "Campos requeridos faltantes en detalle" });
      return;
    }
    if (!Number.isInteger(d.cantidadRequerida) || d.cantidadRequerida <= 0) {
      res.status(400).json({ error: "cantidadRequerida debe ser un entero positivo" });
      return;
    }
  }

  // Validate medicamentos exist
  for (const d of detalles!) {
    const medExists = await prisma.medicamento.findUnique({
      where: { CodMedicamento: d.CodMedicamento as number },
    });
    if (!medExists) {
      res.status(404).json({ error: `Medicamento CodMedicamento=${d.CodMedicamento} no encontrado` });
      return;
    }
  }

  // Get the authenticated user's id
  const userId = req.user!.sub;

  try {
    const orden = await prisma.ordenVenta.create({
      data: {
        fechaEmision: new Date(fechaEmision!),
        Motivo: Motivo!,
        Situacion: SituacionVenta.PENDIENTE,
        id_usuario: userId,
        detalles: {
          create: detalles!.map((d) => ({
            CodMedicamento: d.CodMedicamento as number,
            descripcionMed: d.descripcionMed as string,
            cantidadRequerida: d.cantidadRequerida as number,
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

  const validTransitions: SituacionVenta[] = [SituacionVenta.DESPACHADA, SituacionVenta.ANULADA];
  if (!Situacion || !validTransitions.includes(Situacion as SituacionVenta)) {
    res.status(400).json({ error: "Situacion inválida" });
    return;
  }

  try {
    const orden = await prisma.ordenVenta.findUnique({
      where: { NroOrdenVta: id },
      include: {
        detalles: true,
      },
    });

    if (!orden) {
      res.status(404).json({ error: "Orden de venta no encontrada" });
      return;
    }

    if (orden.Situacion !== SituacionVenta.PENDIENTE) {
      res.status(400).json({
        error: `Transición no permitida: la orden ya fue ${orden.Situacion}`,
      });
      return;
    }

    if (Situacion === SituacionVenta.DESPACHADA) {
      // Pre-validate ALL stocks first (outside transaction to give clear error)
      for (const detalle of orden.detalles) {
        const med = await prisma.medicamento.findUnique({
          where: { CodMedicamento: detalle.CodMedicamento },
        });
        if (!med) {
          res.status(404).json({ error: `Medicamento CodMedicamento=${detalle.CodMedicamento} no encontrado` });
          return;
        }
        if (med.stock < detalle.cantidadRequerida) {
          res.status(409).json({
            error: `Stock insuficiente para ${med.descripcionMed}: disponible ${med.stock}, requerido ${detalle.cantidadRequerida}`,
          });
          return;
        }
      }

      // All stocks valid — execute atomic transaction
      await prisma.$transaction(async (tx) => {
        await tx.ordenVenta.update({
          where: { NroOrdenVta: id },
          data: { Situacion: SituacionVenta.DESPACHADA },
        });

        for (const detalle of orden.detalles) {
          await tx.medicamento.update({
            where: { CodMedicamento: detalle.CodMedicamento },
            data: { stock: { decrement: detalle.cantidadRequerida } },
          });
        }
      });
    } else {
      // ANULADA — just update status, no stock reversal
      await prisma.ordenVenta.update({
        where: { NroOrdenVta: id },
        data: { Situacion: SituacionVenta.ANULADA },
      });
    }

    // Return with full include
    const finalOrden = await prisma.ordenVenta.findUnique({
      where: { NroOrdenVta: id },
      include: ORDEN_INCLUDE,
    });

    res.json(finalOrden);
  } catch (err) {
    handlePrismaError(err, res);
  }
};
