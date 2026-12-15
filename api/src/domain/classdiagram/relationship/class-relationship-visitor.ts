import type { Aggregation } from "./aggregation.js";
import type { ClassAssociation } from "./class-association.js";
import type { ClassGeneralization } from "./class-generalization.js";
import type { Composition } from "./composition.js";

export interface ClassRelationshipVisitor<T> {
  visitAssociation(relationship: ClassAssociation): T;
  visitAggregation(relationship: Aggregation): T;
  visitComposition(relationship: Composition): T;
  visitGeneralization(relationship: ClassGeneralization): T;
}
