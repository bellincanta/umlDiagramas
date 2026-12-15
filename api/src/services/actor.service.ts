import { randomUUID } from "node:crypto";
import { DiagramType } from "../domain/diagram.js";
import { Actor } from "../domain/usecase/actor.js";
import type { ActorRepository } from "../models/repositories/actor.repository.js";
import type { DiagramRepository } from "../models/repositories/diagram.repository.js";
import { ensureDiagramType } from "./diagram-type-guard.js";

export class ActorService {
  constructor(
    private readonly actorRepository: ActorRepository,
    private readonly diagramRepository: DiagramRepository,
  ) {}

  async addActor(diagramId: string, name: string): Promise<Actor> {
    await ensureDiagramType(this.diagramRepository, diagramId, DiagramType.USE_CASE);

    const actor = new Actor(randomUUID(), name, diagramId);
    await this.actorRepository.create(actor);
    return actor;
  }

  async removeActor(diagramId: string, actorId: string): Promise<void> {
    await this.actorRepository.delete(diagramId, actorId);
  }
}
