import { Router } from "express";
import { Rol } from "@prisma/client";
import * as tipoMedicController from "../controllers/tipoMedic.controller";
import { authorize, verifyToken } from "../middleware/auth";

const router = Router();

router.get("/", verifyToken, tipoMedicController.getAll);
router.get("/:id", verifyToken, tipoMedicController.getById);
router.post("/", verifyToken, authorize(Rol.ADMIN), tipoMedicController.create);
router.put("/:id", verifyToken, authorize(Rol.ADMIN), tipoMedicController.update);
router.delete("/:id", verifyToken, authorize(Rol.ADMIN), tipoMedicController.remove);

export default router;
