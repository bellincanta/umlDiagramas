import { randomUUID } from "node:crypto";
import { Aggregation } from "../domain/classdiagram/relationship/aggregation.js";
import { ClassAssociation, Navigability } from "../domain/classdiagram/relationship/class-association.js";
import { ClassGeneralization } from "../domain/classdiagram/relationship/class-generalization.js";
import { type ClassRelationship, ClassRelationshipKind } from "../domain/classdiagram/relationship/class-relationship.js";
import { ClassRelationshipRuleEngine } from "../domain/classdiagram/relationship/class-relationship-rule-engine.js";
import { Composition } from "../domain/classdiagram/relationship/composition.js";
import type { RelationshipEnds } from "../domain/classdiagram/relationship/relationship-with-ends.js";
import type { UmlClass } from "../domain/classdiagram/uml-class.js";
import { DiagramType } from "../domain/diagram.js";
import { DiagramNotFoundError, InvalidRelationshipError } from "../domain/errors/domain-errors.js";
import type { ClassDiagramRepository } from "../models/repositories/class-diagram.repository.js";
import type { DiagramRepository } from "../models/repositories/diagram.repository.js";
import { ensureDiagramType } from "./diagram-type-guard.js";

export interface CreateClassRelationshipInput extends RelationshipEnds {
  kind: ClassRelationshipKind;
  sourceId: string;
  targetId: string;
  navigability?: Navigability;
}

export class ClassRelationshipService {
  private readonly ruleEngine = new ClassRelationshipRuleEngine();

  constructor(
    private readonly classDiagramRepository: ClassDiagramRepository,
    private readonly diagramRepository: DiagramRepository,
  ) {}

  async addRelationship(diagramId: string, input: CreateClassRelationshipInput): Promise<ClassRelationship> {
    await ensureDiagramType(this.diagramRepository, diagramId, DiagramType.CLASS);
    const diagram = await this.classDiagramRepository.findFullById(diagramId);
    if (!diagram) {
      throw new DiagramNotFoundError(diagramId);
    }

    const source = diagram.findClass(input.sourceId);
    const target = diagram.findClass(input.targetId);
    if (!source || !target) {
      throw new InvalidRelationshipError([
        { code: "ELEMENT_NOT_FOUND", message: "Classe referenciada não existe no diagrama." },
      ]);
    }

    const relationship = this.buildRelationship(diagramId, input, source, target);
    // Lança InvalidRelationshipError se violar alguma regra do ClassRelationshipRuleEngine.
    diagram.addRelationship(relationship, this.ruleEngine);
    await this.classDiagramRepository.createRelationship(relationship);
    return relationship;
  }

  async removeRelationship(diagramId: string, relationshipId: string): Promise<void> {
    await this.classDiagramRepository.deleteRelationship(diagramId, relationshipId);
  }

  private buildRelationship(
    diagramId: string,
    input: CreateClassRelationshipInput,
    source: UmlClass,
    target: UmlClass,
  ): ClassRelationship {
    const id = randomUUID();
    const ends: RelationshipEnds = {
      name: input.name,
      sourceMultiplicity: input.sourceMultiplicity,
      targetMultiplicity: input.targetMultiplicity,
    };
    switch (input.kind) {
      case ClassRelationshipKind.ASSOCIATION:
        return new ClassAssociation(id, diagramId, source, target, ends, input.navigability ?? Navigability.NONE);
      case ClassRelationshipKind.AGGREGATION:
        return new Aggregation(id, diagramId, source, target, ends);
      case ClassRelationshipKind.COMPOSITION:
        return new Composition(id, diagramId, source, target, ends);
      case ClassRelationshipKind.GENERALIZATION:
        return new ClassGeneralization(id, diagramId, source, target);
    }
  }
}
