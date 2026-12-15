import type { ValidationError, ValidationResult } from "../../errors/domain-errors.js";
import type { UmlClass } from "../uml-class.js";
import type { ClassRelationshipVisitor } from "./class-relationship-visitor.js";

export enum ClassRelationshipKind {
  ASSOCIATION = "ASSOCIATION",
  AGGREGATION = "AGGREGATION",
  COMPOSITION = "COMPOSITION",
  GENERALIZATION = "GENERALIZATION",
}

/**
 * Base dos relacionamentos do diagrama de classes. Mesmo desenho do
 * `Relationship` de casos de uso: Template Method para validar e Visitor para
 * renderizar.
 */
export abstract class ClassRelationship {
  protected constructor(
    readonly id: string,
    readonly diagramId: string,
    readonly source: UmlClass,
    readonly target: UmlClass,
  ) {}

  abstract readonly kind: ClassRelationshipKind;

  validate(): ValidationResult {
    const structural = this.validateStructural();
    if (!structural.ok) {
      return structural;
    }
    return this.validateSpecificRules();
  }

  /** Só a associação pode ser reflexiva (ligar uma classe a ela mesma). */
  protected allowsSelfRelationship(): boolean {
    return false;
  }

  private validateStructural(): ValidationResult {
    const errors: ValidationError[] = [];

    if (this.source.id === this.target.id && !this.allowsSelfRelationship()) {
      errors.push({
        code: "SELF_RELATIONSHIP",
        message: "Só a associação pode ligar uma classe a ela mesma (associação reflexiva).",
      });
    }

    if (this.source.diagramId !== this.diagramId || this.target.diagramId !== this.diagramId) {
      errors.push({
        code: "CROSS_DIAGRAM",
        message: "As classes relacionadas devem pertencer ao mesmo diagrama.",
      });
    }

    return { ok: errors.length === 0, errors };
  }

  protected abstract validateSpecificRules(): ValidationResult;

  abstract accept<T>(visitor: ClassRelationshipVisitor<T>): T;
}
