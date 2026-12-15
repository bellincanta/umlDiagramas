import { DiagramType } from "../domain/diagram.js";
import { DiagramNotFoundError, WrongDiagramTypeError } from "../domain/errors/domain-errors.js";
import type { DiagramRepository } from "../models/repositories/diagram.repository.js";

const TYPE_NAMES: Record<DiagramType, string> = {
  [DiagramType.USE_CASE]: "de casos de uso",
  [DiagramType.CLASS]: "de classes",
};

/**
 * Garante que o diagrama existe e é do tipo esperado — evita, por exemplo,
 * adicionar um ator a um diagrama de classes.
 */
export async function ensureDiagramType(
  diagramRepository: Pick<DiagramRepository, "findTypeById">,
  diagramId: string,
  expected: DiagramType,
): Promise<void> {
  const type = await diagramRepository.findTypeById(diagramId);
  if (!type) {
    throw new DiagramNotFoundError(diagramId);
  }
  if (type !== expected) {
    throw new WrongDiagramTypeError(TYPE_NAMES[expected]);
  }
}
