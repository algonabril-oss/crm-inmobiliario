-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "name" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "leads" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "full_name" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "origen" TEXT NOT NULL DEFAULT 'WEB',
    "operacion" TEXT NOT NULL DEFAULT 'VENTA',
    "zona" TEXT,
    "presupuesto" REAL NOT NULL DEFAULT 0,
    "estado" TEXT NOT NULL DEFAULT 'NUEVO',
    "resultado_cierre" TEXT,
    "motivo_perdida" TEXT,
    "proxima_accion" TEXT,
    "fecha_accion" DATETIME,
    "notas" TEXT,
    "deleted_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "clients" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "lead_id" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "operacion" TEXT,
    "zona" TEXT,
    "presupuesto" REAL,
    "notas" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "clients_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "leads_estado_idx" ON "leads"("estado");

-- CreateIndex
CREATE INDEX "leads_estado_fecha_accion_idx" ON "leads"("estado", "fecha_accion");

-- CreateIndex
CREATE INDEX "leads_zona_idx" ON "leads"("zona");

-- CreateIndex
CREATE INDEX "leads_origen_idx" ON "leads"("origen");

-- CreateIndex
CREATE INDEX "leads_operacion_idx" ON "leads"("operacion");

-- CreateIndex
CREATE UNIQUE INDEX "clients_lead_id_key" ON "clients"("lead_id");
