-- Diagramas criados antes do login não têm dono e são descartados (decisão do
-- projeto). Atores, casos de uso e relacionamentos são removidos em cascata.
DELETE FROM "Diagram";

-- AlterTable
ALTER TABLE "Diagram" ADD COLUMN "ownerId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Diagram_ownerId_idx" ON "Diagram"("ownerId");

-- AddForeignKey
ALTER TABLE "Diagram" ADD CONSTRAINT "Diagram_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
