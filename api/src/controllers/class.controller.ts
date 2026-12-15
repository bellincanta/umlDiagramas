import { Router } from "express";
import { validateBody } from "../middlewares/validate-body.js";
import type { UmlClassService } from "../services/uml-class.service.js";
import { createAttributeSchema, createClassSchema, createOperationSchema } from "../validation/class.schemas.js";

type ClassParams = { diagramId: string; classId: string };

export function createClassController(umlClassService: UmlClassService): Router {
  const router = Router({ mergeParams: true });

  router.post<{ diagramId: string }>("/", validateBody(createClassSchema), async (req, res) => {
    const umlClass = await umlClassService.addClass(req.params.diagramId, req.body.name, req.body.isAbstract);
    res.status(201).json({
      id: umlClass.id,
      name: umlClass.name,
      isAbstract: umlClass.isAbstract,
      diagramId: umlClass.diagramId,
    });
  });

  router.delete<ClassParams>("/:classId", async (req, res) => {
    await umlClassService.removeClass(req.params.diagramId, req.params.classId);
    res.status(204).send();
  });

  router.post<ClassParams>("/:classId/attributes", validateBody(createAttributeSchema), async (req, res) => {
    const attribute = await umlClassService.addAttribute(req.params.diagramId, req.params.classId, req.body);
    res.status(201).json({
      id: attribute.id,
      visibility: attribute.visibility,
      name: attribute.name,
      type: attribute.type,
      notation: attribute.notation,
    });
  });

  router.delete<ClassParams & { attributeId: string }>("/:classId/attributes/:attributeId", async (req, res) => {
    await umlClassService.removeAttribute(req.params.diagramId, req.params.classId, req.params.attributeId);
    res.status(204).send();
  });

  router.post<ClassParams>("/:classId/operations", validateBody(createOperationSchema), async (req, res) => {
    const operation = await umlClassService.addOperation(req.params.diagramId, req.params.classId, req.body);
    res.status(201).json({
      id: operation.id,
      visibility: operation.visibility,
      name: operation.name,
      parameters: operation.parameters,
      returnType: operation.returnType,
      notation: operation.notation,
    });
  });

  router.delete<ClassParams & { operationId: string }>("/:classId/operations/:operationId", async (req, res) => {
    await umlClassService.removeOperation(req.params.diagramId, req.params.classId, req.params.operationId);
    res.status(204).send();
  });

  return router;
}
