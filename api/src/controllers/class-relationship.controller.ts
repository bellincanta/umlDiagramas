import { Router } from "express";
import { validateBody } from "../middlewares/validate-body.js";
import type { ClassRelationshipService } from "../services/class-relationship.service.js";
import { createClassRelationshipSchema } from "../validation/class-relationship.schemas.js";

export function createClassRelationshipController(classRelationshipService: ClassRelationshipService): Router {
  const router = Router({ mergeParams: true });

  router.post<{ diagramId: string }>("/", validateBody(createClassRelationshipSchema), async (req, res) => {
    const relationship = await classRelationshipService.addRelationship(req.params.diagramId, {
      kind: req.body.type,
      sourceId: req.body.sourceId,
      targetId: req.body.targetId,
      name: req.body.name,
      sourceMultiplicity: req.body.sourceMultiplicity,
      targetMultiplicity: req.body.targetMultiplicity,
      navigability: req.body.navigability,
    });
    res.status(201).json({
      id: relationship.id,
      kind: relationship.kind,
      sourceId: relationship.source.id,
      targetId: relationship.target.id,
    });
  });

  router.delete<{ diagramId: string; relationshipId: string }>("/:relationshipId", async (req, res) => {
    await classRelationshipService.removeRelationship(req.params.diagramId, req.params.relationshipId);
    res.status(204).send();
  });

  return router;
}
