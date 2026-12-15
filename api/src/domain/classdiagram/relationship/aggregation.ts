import type { UmlClass } from "../uml-class.js";
import { ClassRelationshipKind } from "./class-relationship.js";
import type { ClassRelationshipVisitor } from "./class-relationship-visitor.js";
import { type RelationshipEnds, RelationshipWithEnds } from "./relationship-with-ends.js";

/**
 * Agregação (losango vazado): todo-parte fraco, a parte vive sem o todo.
 * Convenção: `source` é o todo, `target` é a parte.
 */
export class Aggregation extends RelationshipWithEnds {
  readonly kind = ClassRelationshipKind.AGGREGATION;

  constructor(id: string, diagramId: string, whole: UmlClass, part: UmlClass, ends: RelationshipEnds = {}) {
    super(id, diagramId, whole, part, ends);
  }

  accept<T>(visitor: ClassRelationshipVisitor<T>): T {
    return visitor.visitAggregation(this);
  }
}
