import { Router } from "express";
import { Rol } from "@prisma/client";
import * as especialidadController from "../controllers/especialidad.controller";
import { authorize, verifyToken } from "../middleware/auth";

const router = Router();

router.get("/", verifyToken, especialidadController.getAll);
router.get("/:id", verifyToken, especialidadController.getById);
router.post("/", verifyToken, authorize(Rol.ADMIN), especialidadController.create);
router.put("/:id", verifyToken, authorize(Rol.ADMIN), especialidadController.update);
router.delete("/:id", verifyToken, authorize(Rol.ADMIN), especialidadController.remove);

export default router;
