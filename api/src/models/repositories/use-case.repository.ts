import type { UseCase } from "../../domain/usecase/use-case.js";
import { prisma } from "../prisma/client.js";

export class UseCaseRepository {
  async create(useCase: UseCase): Promise<void> {
    await prisma.useCase.create({
      data: { id: useCase.id, name: useCase.name, diagramId: useCase.diagramId },
    });
  }

  /** Remove o caso de uso e os relacionamentos dele (que não têm FK para cascatear). */
  async delete(diagramId: string, useCaseId: string): Promise<void> {
    await prisma.$transaction([
      prisma.relationship.deleteMany({ where: { diagramId, OR: [{ sourceId: useCaseId }, { targetId: useCaseId }] } }),
      prisma.useCase.delete({ where: { id: useCaseId, diagramId } }),
    ]);
  }
}
