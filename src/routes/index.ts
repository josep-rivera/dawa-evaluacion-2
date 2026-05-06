import { Router } from "express";
import authRoutes from "./auth.routes";
import laboratorioRoutes from "./laboratorio.routes";
import especialidadRoutes from "./especialidad.routes";
import tipoMedicRoutes from "./tipoMedic.routes";
import medicamentoRoutes from "./medicamento.routes";
import compraRoutes from "./compra.routes";
import ventaRoutes from "./venta.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/laboratorios", laboratorioRoutes);
router.use("/especialidades", especialidadRoutes);
router.use("/tipos-medic", tipoMedicRoutes);
router.use("/medicamentos", medicamentoRoutes);
router.use("/compras", compraRoutes);
router.use("/ventas", ventaRoutes);

export default router;
