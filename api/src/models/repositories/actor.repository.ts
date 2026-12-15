import type { Actor } from "../../domain/usecase/actor.js";
import { prisma } from "../prisma/client.js";

export class ActorRepository {
  async create(actor: Actor): Promise<void> {
    await prisma.actor.create({
      data: { id: actor.id, name: actor.name, diagramId: actor.diagramId },
    });
  }

  /** Remove o ator e os relacionamentos dele (que não têm FK para cascatear). */
  async delete(diagramId: string, actorId: string): Promise<void> {
    await prisma.$transaction([
      prisma.relationship.deleteMany({ where: { diagramId, OR: [{ sourceId: actorId }, { targetId: actorId }] } }),
      prisma.actor.delete({ where: { id: actorId, diagramId } }),
    ]);
  }
}
