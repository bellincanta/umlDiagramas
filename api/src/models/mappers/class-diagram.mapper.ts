import type {
  ClassAttribute as PrismaClassAttributeRecord,
  ClassOperation as PrismaClassOperationRecord,
  ClassRelationship as PrismaClassRelationshipRecord,
  Diagram as PrismaDiagramRecord,
  UmlClass as PrismaUmlClassRecord,
} from "../../generated/prisma/client.js";
import { ClassDiagram } from "../../domain/classdiagram/class-diagram.js";
import { ClassAttribute, ClassOperation, Visibility } from "../../domain/classdiagram/class-member.js";
import { Aggregation } from "../../domain/classdiagram/relationship/aggregation.js";
import { ClassAssociation, Navigability } from "../../domain/classdiagram/relationship/class-association.js";
import { ClassGeneralization } from "../../domain/classdiagram/relationship/class-generalization.js";
import { type ClassRelationship, ClassRelationshipKind } from "../../domain/classdiagram/relationship/class-relationship.js";
import { Composition } from "../../domain/classdiagram/relationship/composition.js";
import { RelationshipWithEnds } from "../../domain/classdiagram/relationship/relationship-with-ends.js";
import { UmlClass } from "../../domain/classdiagram/uml-class.js";
import { DomainError } from "../../domain/errors/domain-errors.js";

export type ClassDiagramWithRelations = PrismaDiagramRecord & {
  classes: (PrismaUmlClassRecord & {
    attributes: PrismaClassAttributeRecord[];
    operations: PrismaClassOperationRecord[];
  })[];
  classRelationships: PrismaClassRelationshipRecord[];
};

export function toDomainClassDiagram(record: ClassDiagramWithRelations): ClassDiagram {
  const diagram = new ClassDiagram(record.id, record.title);

  for (const classRecord of record.classes) {
    diagram.addClass(toDomainClass(classRecord));
  }
  for (const relationshipRecord of record.classRelationships) {
    const source = diagram.findClass(relationshipRecord.sourceId);
    const target = diagram.findClass(relationshipRecord.targetId);
    if (!source || !target) {
      throw new DomainError(
        `Inconsistência de dados: relacionamento "${relationshipRecord.id}" referencia uma classe que não existe no diagrama.`,
      );
    }
    diagram.restoreRelationship(toDomainClassRelationship(relationshipRecord, source, target));
  }

  return diagram;
}

export function toDomainClass(record: ClassDiagramWithRelations["classes"][number]): UmlClass {
  const umlClass = new UmlClass(record.id, record.name, record.diagramId, record.isAbstract);
  for (const attribute of record.attributes) {
    umlClass.addAttribute(
      new ClassAttribute(attribute.id, attribute.classId, attribute.visibility as Visibility, attribute.name, attribute.type),
    );
  }
  for (const operation of record.operations) {
    umlClass.addOperation(
      new ClassOperation(
        operation.id,
        operation.classId,
        operation.visibility as Visibility,
        operation.name,
        operation.parameters,
        operation.returnType,
      ),
    );
  }
  return umlClass;
}

export function toDomainClassRelationship(
  record: PrismaClassRelationshipRecord,
  source: UmlClass,
  target: UmlClass,
): ClassRelationship {
  const ends = {
    name: record.name ?? undefined,
    sourceMultiplicity: record.sourceMultiplicity ?? undefined,
    targetMultiplicity: record.targetMultiplicity ?? undefined,
  };
  switch (record.kind as ClassRelationshipKind) {
    case ClassRelationshipKind.ASSOCIATION:
      return new ClassAssociation(
        record.id,
        record.diagramId,
        source,
        target,
        ends,
        (record.navigability as Navigability | null) ?? Navigability.NONE,
      );
    case ClassRelationshipKind.AGGREGATION:
      return new Aggregation(record.id, record.diagramId, source, target, ends);
    case ClassRelationshipKind.COMPOSITION:
      return new Composition(record.id, record.diagramId, source, target, ends);
    case ClassRelationshipKind.GENERALIZATION:
      return new ClassGeneralization(record.id, record.diagramId, source, target);
  }
}

export function toClassRelationshipPersistenceData(relationship: ClassRelationship) {
  const withEnds = relationship instanceof RelationshipWithEnds ? relationship : undefined;
  return {
    id: relationship.id,
    diagramId: relationship.diagramId,
    kind: relationship.kind,
    sourceId: relationship.source.id,
    targetId: relationship.target.id,
    name: withEnds?.name ?? null,
    sourceMultiplicity: withEnds?.sourceMultiplicity ?? null,
    targetMultiplicity: withEnds?.targetMultiplicity ?? null,
    navigability: relationship instanceof ClassAssociation ? relationship.navigability : null,
  };
}
