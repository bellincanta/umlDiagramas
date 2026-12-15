import type { ValidationError, ValidationResult } from "../../errors/domain-errors.js";
import { type ClassRelationship, ClassRelationshipKind } from "./class-relationship.js";

/** O que o engine precisa saber do diagrama, sem depender da classe concreta. */
export interface ClassDiagramContext {
  readonly id: string;
  hasClass(classId: string): boolean;
  hasDuplicateRelationship(relationship: ClassRelationship): boolean;
  /** `classId` herda (direta ou indiretamente) de `ancestorId`? */
  isSubclassOf(classId: string, ancestorId: string): boolean;
}

export class ClassRelationshipRuleEngine {
  validate(relationship: ClassRelationship, diagram: ClassDiagramContext): ValidationResult {
    const errors: ValidationError[] = [];

    if (!diagram.hasClass(relationship.source.id) || !diagram.hasClass(relationship.target.id)) {
      errors.push({ code: "ELEMENT_NOT_FOUND", message: "Classe referenciada não existe no diagrama." });
      return { ok: false, errors };
    }

    errors.push(...relationship.validate().errors);

    if (diagram.hasDuplicateRelationship(relationship)) {
      errors.push({
        code: "DUPLICATE_RELATIONSHIP",
        message: "Já existe um relacionamento idêntico entre estas classes.",
      });
    }

    if (
      relationship.kind === ClassRelationshipKind.GENERALIZATION &&
      diagram.isSubclassOf(relationship.target.id, relationship.source.id)
    ) {
      errors.push({
        code: "GENERALIZATION_CYCLE",
        message: `Ciclo de herança: "${relationship.target.name}" já é uma especialização de "${relationship.source.name}", então "${relationship.source.name}" não pode herdar dela.`,
      });
    }

    return { ok: errors.length === 0, errors };
  }
}
