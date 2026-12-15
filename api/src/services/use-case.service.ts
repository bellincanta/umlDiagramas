import { randomUUID } from "node:crypto";
import { DiagramType } from "../domain/diagram.js";
import { UseCase } from "../domain/usecase/use-case.js";
import type { DiagramRepository } from "../models/repositories/diagram.repository.js";
import type { UseCaseRepository } from "../models/repositories/use-case.repository.js";
import { ensureDiagramType } from "./diagram-type-guard.js";

export class UseCaseService {
  constructor(
    private readonly useCaseRepository: UseCaseRepository,
    private readonly diagramRepository: DiagramRepository,
  ) {}

  async addUseCase(diagramId: string, name: string): Promise<UseCase> {
    await ensureDiagramType(this.diagramRepository, diagramId, DiagramType.USE_CASE);

    const useCase = new UseCase(randomUUID(), name, diagramId);
    await this.useCaseRepository.create(useCase);
    return useCase;
  }

  async removeUseCase(diagramId: string, useCaseId: string): Promise<void> {
    await this.useCaseRepository.delete(diagramId, useCaseId);
  }
}
