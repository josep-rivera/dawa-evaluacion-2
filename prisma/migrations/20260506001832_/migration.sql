-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('ADMIN', 'VENDEDOR', 'ALMACEN');

-- CreateEnum
CREATE TYPE "SituacionCompra" AS ENUM ('PENDIENTE', 'RECIBIDA', 'ANULADA');

-- CreateEnum
CREATE TYPE "SituacionVenta" AS ENUM ('PENDIENTE', 'DESPACHADA', 'ANULADA');

-- CreateTable
CREATE TABLE "usuario" (
    "id_usuario" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "rol" "Rol" NOT NULL DEFAULT 'VENDEDOR',

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "laboratorio" (
    "CodLab" SERIAL NOT NULL,
    "razonSocial" TEXT NOT NULL,
    "direccion" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "contacto" TEXT NOT NULL,

    CONSTRAINT "laboratorio_pkey" PRIMARY KEY ("CodLab")
);

-- CreateTable
CREATE TABLE "especialidad" (
    "CodEspec" SERIAL NOT NULL,
    "descripcionEsp" TEXT NOT NULL,

    CONSTRAINT "especialidad_pkey" PRIMARY KEY ("CodEspec")
);

-- CreateTable
CREATE TABLE "tipo_medic" (
    "CodTipoMed" SERIAL NOT NULL,
    "descripcion" TEXT NOT NULL,

    CONSTRAINT "tipo_medic_pkey" PRIMARY KEY ("CodTipoMed")
);

-- CreateTable
CREATE TABLE "medicamento" (
    "CodMedicamento" SERIAL NOT NULL,
    "descripcionMed" TEXT NOT NULL,
    "fechaFabricacion" TIMESTAMP(3) NOT NULL,
    "fechaVencimiento" TIMESTAMP(3) NOT NULL,
    "Presentacion" TEXT NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "precioVentaUni" DECIMAL(10,2) NOT NULL,
    "precioVentaPres" DECIMAL(10,2) NOT NULL,
    "Marca" TEXT NOT NULL,
    "CodTipoMed" INTEGER NOT NULL,
    "CodEspec" INTEGER NOT NULL,

    CONSTRAINT "medicamento_pkey" PRIMARY KEY ("CodMedicamento")
);

-- CreateTable
CREATE TABLE "orden_compra" (
    "NroOrdenC" SERIAL NOT NULL,
    "fechaEmision" TIMESTAMP(3) NOT NULL,
    "Situacion" "SituacionCompra" NOT NULL DEFAULT 'PENDIENTE',
    "Total" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "NrofacturaProv" TEXT NOT NULL,
    "CodLab" INTEGER NOT NULL,

    CONSTRAINT "orden_compra_pkey" PRIMARY KEY ("NroOrdenC")
);

-- CreateTable
CREATE TABLE "detalle_orden_compra" (
    "id_orden_compra" INTEGER NOT NULL,
    "CodMedicamento" INTEGER NOT NULL,
    "descripcion" TEXT NOT NULL,
    "cantidad" INTEGER NOT NULL,
    "precio" DECIMAL(10,2) NOT NULL,
    "montouni" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "detalle_orden_compra_pkey" PRIMARY KEY ("id_orden_compra","CodMedicamento")
);

-- CreateTable
CREATE TABLE "orden_venta" (
    "NroOrdenVta" SERIAL NOT NULL,
    "fechaEmision" TIMESTAMP(3) NOT NULL,
    "Motivo" TEXT NOT NULL,
    "Situacion" "SituacionVenta" NOT NULL DEFAULT 'PENDIENTE',
    "id_usuario" INTEGER NOT NULL,

    CONSTRAINT "orden_venta_pkey" PRIMARY KEY ("NroOrdenVta")
);

-- CreateTable
CREATE TABLE "detalle_orden_vta" (
    "id_orden_venta" INTEGER NOT NULL,
    "CodMedicamento" INTEGER NOT NULL,
    "descripcionMed" TEXT NOT NULL,
    "cantidadRequerida" INTEGER NOT NULL,

    CONSTRAINT "detalle_orden_vta_pkey" PRIMARY KEY ("id_orden_venta","CodMedicamento")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuario_email_key" ON "usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "laboratorio_razonSocial_key" ON "laboratorio"("razonSocial");

-- CreateIndex
CREATE UNIQUE INDEX "especialidad_descripcionEsp_key" ON "especialidad"("descripcionEsp");

-- CreateIndex
CREATE UNIQUE INDEX "tipo_medic_descripcion_key" ON "tipo_medic"("descripcion");

-- AddForeignKey
ALTER TABLE "medicamento" ADD CONSTRAINT "medicamento_CodTipoMed_fkey" FOREIGN KEY ("CodTipoMed") REFERENCES "tipo_medic"("CodTipoMed") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medicamento" ADD CONSTRAINT "medicamento_CodEspec_fkey" FOREIGN KEY ("CodEspec") REFERENCES "especialidad"("CodEspec") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orden_compra" ADD CONSTRAINT "orden_compra_CodLab_fkey" FOREIGN KEY ("CodLab") REFERENCES "laboratorio"("CodLab") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_orden_compra" ADD CONSTRAINT "detalle_orden_compra_id_orden_compra_fkey" FOREIGN KEY ("id_orden_compra") REFERENCES "orden_compra"("NroOrdenC") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_orden_compra" ADD CONSTRAINT "detalle_orden_compra_CodMedicamento_fkey" FOREIGN KEY ("CodMedicamento") REFERENCES "medicamento"("CodMedicamento") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orden_venta" ADD CONSTRAINT "orden_venta_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_orden_vta" ADD CONSTRAINT "detalle_orden_vta_id_orden_venta_fkey" FOREIGN KEY ("id_orden_venta") REFERENCES "orden_venta"("NroOrdenVta") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalle_orden_vta" ADD CONSTRAINT "detalle_orden_vta_CodMedicamento_fkey" FOREIGN KEY ("CodMedicamento") REFERENCES "medicamento"("CodMedicamento") ON DELETE RESTRICT ON UPDATE CASCADE;
