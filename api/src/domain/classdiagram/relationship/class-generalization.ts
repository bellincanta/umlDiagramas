import type { ValidationResult } from "../../errors/domain-errors.js";
import type { UmlClass } from "../uml-class.js";
import { ClassRelationship, ClassRelationshipKind } from "./class-relationship.js";
import type { ClassRelationshipVisitor } from "./class-relationship-visitor.js";

/**
 * Generalização (herança, "é um"), entre classes e não entre objetos: por isso
 * não tem nome nem multiplicidade.
 * Convenção: `source` é a subclasse, `target` é a superclasse.
 */
export class ClassGeneralization extends ClassRelationship {
  readonly kind = ClassRelationshipKind.GENERALIZATION;

  constructor(id: string, diagramId: string, subclass: UmlClass, superclass: UmlClass) {
    super(id, diagramId, subclass, superclass);
  }

  protected validateSpecificRules(): ValidationResult {
    return { ok: true, errors: [] };
  }

  accept<T>(visitor: ClassRelationshipVisitor<T>): T {
    return visitor.visitGeneralization(this);
  }
}
