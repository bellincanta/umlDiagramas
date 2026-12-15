-- CreateEnum
CREATE TYPE "Visibility" AS ENUM ('PUBLIC', 'PRIVATE', 'PROTECTED', 'PACKAGE');

-- CreateEnum
CREATE TYPE "ClassRelationshipKind" AS ENUM ('ASSOCIATION', 'AGGREGATION', 'COMPOSITION', 'GENERALIZATION');

-- CreateEnum
CREATE TYPE "Navigability" AS ENUM ('NONE', 'SOURCE_TO_TARGET', 'TARGET_TO_SOURCE', 'BIDIRECTIONAL');

-- AlterEnum
ALTER TYPE "DiagramType" ADD VALUE 'CLASS';

-- CreateTable
CREATE TABLE "UmlClass" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isAbstract" BOOLEAN NOT NULL DEFAULT false,
    "diagramId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UmlClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClassAttribute" (
    "id" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "visibility" "Visibility" NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClassAttribute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClassOperation" (
    "id" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "visibility" "Visibility" NOT NULL,
    "name" TEXT NOT NULL,
    "parameters" TEXT NOT NULL DEFAULT '',
    "returnType" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClassOperation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClassRelationship" (
    "id" TEXT NOT NULL,
    "diagramId" TEXT NOT NULL,
    "kind" "ClassRelationshipKind" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "name" TEXT,
    "sourceMultiplicity" TEXT,
    "targetMultiplicity" TEXT,
    "navigability" "Navigability",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClassRelationship_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UmlClass_diagramId_idx" ON "UmlClass"("diagramId");

-- CreateIndex
CREATE UNIQUE INDEX "UmlClass_diagramId_name_key" ON "UmlClass"("diagramId", "name");

-- CreateIndex
CREATE INDEX "ClassAttribute_classId_idx" ON "ClassAttribute"("classId");

-- CreateIndex
CREATE INDEX "ClassOperation_classId_idx" ON "ClassOperation"("classId");

-- CreateIndex
CREATE INDEX "ClassRelationship_diagramId_idx" ON "ClassRelationship"("diagramId");

-- CreateIndex
CREATE INDEX "ClassRelationship_sourceId_idx" ON "ClassRelationship"("sourceId");

-- CreateIndex
CREATE INDEX "ClassRelationship_targetId_idx" ON "ClassRelationship"("targetId");

-- AddForeignKey
ALTER TABLE "UmlClass" ADD CONSTRAINT "UmlClass_diagramId_fkey" FOREIGN KEY ("diagramId") REFERENCES "Diagram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassAttribute" ADD CONSTRAINT "ClassAttribute_classId_fkey" FOREIGN KEY ("classId") REFERENCES "UmlClass"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassOperation" ADD CONSTRAINT "ClassOperation_classId_fkey" FOREIGN KEY ("classId") REFERENCES "UmlClass"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassRelationship" ADD CONSTRAINT "ClassRelationship_diagramId_fkey" FOREIGN KEY ("diagramId") REFERENCES "Diagram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassRelationship" ADD CONSTRAINT "ClassRelationship_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "UmlClass"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClassRelationship" ADD CONSTRAINT "ClassRelationship_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "UmlClass"("id") ON DELETE CASCADE ON UPDATE CASCADE;

