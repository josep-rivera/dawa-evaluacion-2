import { Router } from "express";
import { Rol } from "@prisma/client";
import * as ventaController from "../controllers/venta.controller";
import { authorize, verifyToken } from "../middleware/auth";

const router = Router();

router.get("/", verifyToken, authorize(Rol.ADMIN, Rol.VENDEDOR), ventaController.getAll);
router.get("/:id", verifyToken, authorize(Rol.ADMIN, Rol.VENDEDOR), ventaController.getById);
router.post("/", verifyToken, authorize(Rol.ADMIN, Rol.VENDEDOR), ventaController.create);
router.patch("/:id/situacion", verifyToken, authorize(Rol.ADMIN, Rol.VENDEDOR), ventaController.updateSituacion);

export default router;
