import type { NextFunction, Request, Response } from "express";
import { DiagramNotFoundError } from "../domain/errors/domain-errors.js";
import type { DiagramRepository } from "../models/repositories/diagram.repository.js";
import { currentUser } from "./authenticate.js";

/**
 * Responde 404 (e não 403) quando o diagrama é de outro usuário, para não
 * revelar que um diagrama com aquele id existe.
 */
export function requireDiagramOwner(diagramRepository: Pick<DiagramRepository, "isOwnedBy">) {
  return async (req: Request<{ diagramId: string }>, res: Response, next: NextFunction): Promise<void> => {
    const { diagramId } = req.params;
    if (!(await diagramRepository.isOwnedBy(diagramId, currentUser(res).id))) {
      throw new DiagramNotFoundError(diagramId);
    }
    next();
  };
}
