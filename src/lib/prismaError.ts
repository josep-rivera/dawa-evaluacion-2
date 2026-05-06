import { Prisma } from "@prisma/client";
import type { Response } from "express";

export function handlePrismaError(err: unknown, res: Response): void {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002":
        res.status(409).json({ error: "Ya existe un registro con ese valor único" });
        return;
      case "P2025":
        res.status(404).json({ error: "Registro no encontrado" });
        return;
      case "P2003":
        res.status(409).json({ error: "No se puede eliminar: tiene registros asociados" });
        return;
      default:
        break;
    }
  }
  console.error(`[${new Date().toISOString()}] Unhandled error:`, err);
  res.status(500).json({ error: "Error interno del servidor" });
}
