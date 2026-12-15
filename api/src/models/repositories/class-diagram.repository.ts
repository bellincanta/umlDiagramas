import type { ClassDiagram } from "../../domain/classdiagram/class-diagram.js";
import type { ClassAttribute, ClassOperation } from "../../domain/classdiagram/class-member.js";
import type { ClassRelationship } from "../../domain/classdiagram/relationship/class-relationship.js";
import type { UmlClass } from "../../domain/classdiagram/uml-class.js";
import { UmlRuleViolationError } from "../../domain/errors/domain-errors.js";
import { toClassRelationshipPersistenceData, toDomainClassDiagram } from "../mappers/class-diagram.mapper.js";
import { prisma } from "../prisma/client.js";

const byCreation = { orderBy: { createdAt: "asc" as const } };

/** Persistência das classes, membros e relacionamentos de um diagrama de classes. */
export class ClassDiagramRepository {
  async findFullById(id: string): Promise<ClassDiagram | null> {
    const record = await prisma.diagram.findUnique({
      where: { id },
      include: {
        classes: { ...byCreation, include: { attributes: byCreation, operations: byCreation } },
        classRelationships: byCreation,
      },
    });
    return record ? toDomainClassDiagram(record) : null;
  }

  async createClass(umlClass: UmlClass): Promise<void> {
    try {
      await prisma.umlClass.create({
        data: { id: umlClass.id, name: umlClass.name, isAbstract: umlClass.isAbstract, diagramId: umlClass.diagramId },
      });
    } catch (err) {
      // P2002 = índice único (diagramId, name): duas criações simultâneas.
      if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
        throw new UmlRuleViolationError([
          { code: "DUPLICATE_CLASS_NAME", message: `Já existe uma classe chamada "${umlClass.name}" neste diagrama.` },
        ]);
      }
      throw err;
    }
  }

  /** Remove a classe; atributos, métodos e relacionamentos dela saem em cascata. */
  async deleteClass(diagramId: string, classId: string): Promise<void> {
    await prisma.umlClass.delete({ where: { id: classId, diagramId } });
  }

  async createAttribute(attribute: ClassAttribute): Promise<void> {
    await prisma.classAttribute.create({
      data: {
        id: attribute.id,
        classId: attribute.classId,
        visibility: attribute.visibility,
        name: attribute.name,
        type: attribute.type,
      },
    });
  }

  async deleteAttribute(diagramId: string, classId: string, attributeId: string): Promise<void> {
    await prisma.classAttribute.delete({ where: { id: attributeId, classId, umlClass: { diagramId } } });
  }

  async createOperation(operation: ClassOperation): Promise<void> {
    await prisma.classOperation.create({
      data: {
        id: operation.id,
        classId: operation.classId,
        visibility: operation.visibility,
        name: operation.name,
        parameters: operation.parameters,
        returnType: operation.returnType,
      },
    });
  }

  async deleteOperation(diagramId: string, classId: string, operationId: string): Promise<void> {
    await prisma.classOperation.delete({ where: { id: operationId, classId, umlClass: { diagramId } } });
  }

  async createRelationship(relationship: ClassRelationship): Promise<void> {
    await prisma.classRelationship.create({ data: toClassRelationshipPersistenceData(relationship) });
  }

  async deleteRelationship(diagramId: string, relationshipId: string): Promise<void> {
    await prisma.classRelationship.delete({ where: { id: relationshipId, diagramId } });
  }
}
