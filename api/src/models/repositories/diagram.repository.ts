import { DiagramType as PrismaDiagramType } from "../../generated/prisma/client.js";
import { DiagramType } from "../../domain/diagram.js";
import type { UseCaseDiagram } from "../../domain/usecase/use-case-diagram.js";
import { toDomainUseCaseDiagram } from "../mappers/diagram.mapper.js";
import { prisma } from "../prisma/client.js";

export interface DiagramSummary {
  id: string;
  title: string;
  type: PrismaDiagramType;
  createdAt: Date;
  updatedAt: Date;
}

const TYPE_TO_PRISMA: Record<DiagramType, PrismaDiagramType> = {
  [DiagramType.USE_CASE]: PrismaDiagramType.USE_CASE,
  [DiagramType.CLASS]: PrismaDiagramType.CLASS,
};

const summarySelect = { id: true, title: true, type: true, createdAt: true, updatedAt: true } as const;

export class DiagramRepository {
  async create(id: string, title: string, ownerId: string, type: DiagramType): Promise<DiagramSummary> {
    return prisma.diagram.create({
      data: { id, title, ownerId, type: TYPE_TO_PRISMA[type] },
      select: summarySelect,
    });
  }

  async findSummariesByOwner(ownerId: string): Promise<DiagramSummary[]> {
    return prisma.diagram.findMany({ where: { ownerId }, orderBy: { createdAt: "desc" }, select: summarySelect });
  }

  async isOwnedBy(id: string, ownerId: string): Promise<boolean> {
    const count = await prisma.diagram.count({ where: { id, ownerId } });
    return count > 0;
  }

  async findSummaryById(id: string): Promise<DiagramSummary | null> {
    return prisma.diagram.findUnique({ where: { id }, select: summarySelect });
  }

  async findFullById(id: string): Promise<UseCaseDiagram | null> {
    const record = await prisma.diagram.findUnique({
      where: { id },
      include: { actors: true, useCases: true, relationships: true },
    });
    if (!record) {
      return null;
    }
    return toDomainUseCaseDiagram(record);
  }

  async findTypeById(id: string): Promise<DiagramType | null> {
    const record = await prisma.diagram.findUnique({ where: { id }, select: { type: true } });
    return record ? (record.type as DiagramType) : null;
  }

  async exists(id: string): Promise<boolean> {
    const count = await prisma.diagram.count({ where: { id } });
    return count > 0;
  }

  async delete(id: string): Promise<void> {
    await prisma.diagram.delete({ where: { id } });
  }
}
