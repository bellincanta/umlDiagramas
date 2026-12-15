import type { UmlClass } from "../uml-class.js";
import { ClassRelationshipKind } from "./class-relationship.js";
import type { ClassRelationshipVisitor } from "./class-relationship-visitor.js";
import { type RelationshipEnds, RelationshipWithEnds } from "./relationship-with-ends.js";

export enum Navigability {
  /** Sem seta: direção ainda não decidida (comum na fase de análise). */
  NONE = "NONE",
  /** A origem conhece (guarda referência para) o destino. */
  SOURCE_TO_TARGET = "SOURCE_TO_TARGET",
  /** O destino conhece a origem. */
  TARGET_TO_SOURCE = "TARGET_TO_SOURCE",
  /** As duas classes se conhecem. */
  BIDIRECTIONAL = "BIDIRECTIONAL",
}

/** Associação simples ("usa"): a forma mais fraca de relacionamento. Pode ser reflexiva. */
export class ClassAssociation extends RelationshipWithEnds {
  readonly kind = ClassRelationshipKind.ASSOCIATION;
  readonly navigability: Navigability;

  constructor(
    id: string,
    diagramId: string,
    source: UmlClass,
    target: UmlClass,
    ends: RelationshipEnds = {},
    navigability: Navigability = Navigability.NONE,
  ) {
    super(id, diagramId, source, target, ends);
    this.navigability = navigability;
  }

  get isReflexive(): boolean {
    return this.source.id === this.target.id;
  }

  protected allowsSelfRelationship(): boolean {
    return true;
  }

  accept<T>(visitor: ClassRelationshipVisitor<T>): T {
    return visitor.visitAssociation(this);
  }
}
