import type { ClassDiagram } from "../../domain/classdiagram/class-diagram.js";
import type { Aggregation } from "../../domain/classdiagram/relationship/aggregation.js";
import type { ClassAssociation } from "../../domain/classdiagram/relationship/class-association.js";
import type { ClassGeneralization } from "../../domain/classdiagram/relationship/class-generalization.js";
import type { ClassRelationship } from "../../domain/classdiagram/relationship/class-relationship.js";
import type { ClassRelationshipVisitor } from "../../domain/classdiagram/relationship/class-relationship-visitor.js";
import type { Composition } from "../../domain/classdiagram/relationship/composition.js";
import type { RelationshipWithEnds } from "../../domain/classdiagram/relationship/relationship-with-ends.js";
import type { ClassDiagramJsonDto, ClassRelationshipJsonDto } from "../dto/class-diagram.dto.js";

export class ClassDiagramJsonRenderer implements ClassRelationshipVisitor<ClassRelationshipJsonDto> {
  render(diagram: ClassDiagram): ClassDiagramJsonDto {
    return {
      type: "CLASS",
      id: diagram.id,
      title: diagram.title,
      classes: diagram.classes.map((umlClass) => ({
        id: umlClass.id,
        name: umlClass.name,
        isAbstract: umlClass.isAbstract,
        attributes: umlClass.attributes.map((attribute) => ({
          id: attribute.id,
          visibility: attribute.visibility,
          name: attribute.name,
          type: attribute.type,
          notation: attribute.notation,
        })),
        operations: umlClass.operations.map((operation) => ({
          id: operation.id,
          visibility: operation.visibility,
          name: operation.name,
          parameters: operation.parameters,
          returnType: operation.returnType,
          notation: operation.notation,
        })),
      })),
      relationships: diagram.relationships.map((relationship) => relationship.accept(this)),
    };
  }

  visitAssociation(relationship: ClassAssociation): ClassRelationshipJsonDto {
    return { ...this.withEnds(relationship), navigability: relationship.navigability };
  }

  visitAggregation(relationship: Aggregation): ClassRelationshipJsonDto {
    return this.withEnds(relationship);
  }

  visitComposition(relationship: Composition): ClassRelationshipJsonDto {
    return this.withEnds(relationship);
  }

  visitGeneralization(relationship: ClassGeneralization): ClassRelationshipJsonDto {
    return this.base(relationship);
  }

  private withEnds(relationship: RelationshipWithEnds): ClassRelationshipJsonDto {
    return {
      ...this.base(relationship),
      ...(relationship.name ? { name: relationship.name } : {}),
      ...(relationship.sourceMultiplicity ? { sourceMultiplicity: relationship.sourceMultiplicity } : {}),
      ...(relationship.targetMultiplicity ? { targetMultiplicity: relationship.targetMultiplicity } : {}),
    };
  }

  private base(relationship: ClassRelationship): ClassRelationshipJsonDto {
    return {
      id: relationship.id,
      kind: relationship.kind,
      sourceId: relationship.source.id,
      targetId: relationship.target.id,
    };
  }
}
