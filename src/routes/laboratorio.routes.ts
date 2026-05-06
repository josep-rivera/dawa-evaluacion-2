import { Router } from "express";
import { Rol } from "@prisma/client";
import * as laboratorioController from "../controllers/laboratorio.controller";
import { authorize, verifyToken } from "../middleware/auth";

const router = Router();

// Any authenticated role can read
router.get("/", verifyToken, laboratorioController.getAll);
router.get("/:id", verifyToken, laboratorioController.getById);

// Only ADMIN can create/update/delete
router.post("/", verifyToken, authorize(Rol.ADMIN), laboratorioController.create);
router.put("/:id", verifyToken, authorize(Rol.ADMIN), laboratorioController.update);
router.delete("/:id", verifyToken, authorize(Rol.ADMIN), laboratorioController.remove);

export default router;
