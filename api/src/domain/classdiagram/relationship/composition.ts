import type { ValidationResult } from "../../errors/domain-errors.js";
import type { UmlClass } from "../uml-class.js";
import { ClassRelationshipKind } from "./class-relationship.js";
import type { ClassRelationshipVisitor } from "./class-relationship-visitor.js";
import { type RelationshipEnds, RelationshipWithEnds } from "./relationship-with-ends.js";

/**
 * Composição (losango preenchido): todo-parte forte, a parte não existe sem o
 * todo e pertence a um único todo por vez.
 * Convenção: `source` é o todo, `target` é a parte.
 */
export class Composition extends RelationshipWithEnds {
  readonly kind = ClassRelationshipKind.COMPOSITION;

  constructor(id: string, diagramId: string, whole: UmlClass, part: UmlClass, ends: RelationshipEnds = {}) {
    super(id, diagramId, whole, part, ends);
  }

  protected validateSpecificRules(): ValidationResult {
    const base = super.validateSpecificRules();
    if (!base.ok) {
      return base;
    }

    const wholeEnd = this.parsedSourceMultiplicity;
    if (wholeEnd && wholeEnd.maxUpper > 1) {
      return {
        ok: false,
        errors: [
          {
            code: "COMPOSITE_MULTIPLICITY",
            message: `Na composição, o lado do todo ("${this.source.name}") deve ter multiplicidade 1 ou 0..1: uma parte pertence a um único todo por vez. Se a parte pode estar em vários todos, use agregação.`,
          },
        ],
      };
    }

    return { ok: true, errors: [] };
  }

  accept<T>(visitor: ClassRelationshipVisitor<T>): T {
    return visitor.visitComposition(this);
  }
}
