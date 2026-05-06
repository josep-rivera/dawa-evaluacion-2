import { Router } from "express";
import { Rol } from "@prisma/client";
import * as medicamentoController from "../controllers/medicamento.controller";
import { authorize, verifyToken } from "../middleware/auth";

const router = Router();

router.get("/", verifyToken, medicamentoController.getAll);
router.get("/:id", verifyToken, medicamentoController.getById);
router.post("/", verifyToken, authorize(Rol.ADMIN), medicamentoController.create);
router.put("/:id", verifyToken, authorize(Rol.ADMIN), medicamentoController.update);
router.delete("/:id", verifyToken, authorize(Rol.ADMIN), medicamentoController.remove);

export default router;
