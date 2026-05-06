import { Router } from "express";
import { Rol } from "@prisma/client";
import * as compraController from "../controllers/compra.controller";
import { authorize, verifyToken } from "../middleware/auth";

const router = Router();

router.get("/", verifyToken, authorize(Rol.ADMIN, Rol.ALMACEN), compraController.getAll);
router.get("/:id", verifyToken, authorize(Rol.ADMIN, Rol.ALMACEN), compraController.getById);
router.post("/", verifyToken, authorize(Rol.ADMIN, Rol.ALMACEN), compraController.create);
router.patch("/:id/situacion", verifyToken, authorize(Rol.ADMIN, Rol.ALMACEN), compraController.updateSituacion);

export default router;
