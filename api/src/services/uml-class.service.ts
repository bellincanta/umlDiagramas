import { randomUUID } from "node:crypto";
import type { ClassDiagram } from "../domain/classdiagram/class-diagram.js";
import { ClassAttribute, ClassOperation, type Visibility } from "../domain/classdiagram/class-member.js";
import { UmlClass } from "../domain/classdiagram/uml-class.js";
import { DiagramType } from "../domain/diagram.js";
import { ClassNotFoundError, DiagramNotFoundError } from "../domain/errors/domain-errors.js";
import type { ClassDiagramRepository } from "../models/repositories/class-diagram.repository.js";
import type { DiagramRepository } from "../models/repositories/diagram.repository.js";
import { ensureDiagramType } from "./diagram-type-guard.js";

export interface CreateAttributeInput {
  visibility: Visibility;
  name: string;
  type: string;
}

export interface CreateOperationInput {
  visibility: Visibility;
  name: string;
  parameters: string;
  returnType: string;
}

export class UmlClassService {
  constructor(
    private readonly classDiagramRepository: ClassDiagramRepository,
    private readonly diagramRepository: DiagramRepository,
  ) {}

  async addClass(diagramId: string, name: string, isAbstract: boolean): Promise<UmlClass> {
    const diagram = await this.loadDiagram(diagramId);
    const umlClass = new UmlClass(randomUUID(), name, diagramId, isAbstract);
    // Lança UmlRuleViolationError se o nome já existir no diagrama.
    diagram.addClass(umlClass);
    await this.classDiagramRepository.createClass(umlClass);
    return umlClass;
  }

  async removeClass(diagramId: string, classId: string): Promise<void> {
    await this.classDiagramRepository.deleteClass(diagramId, classId);
  }

  async addAttribute(diagramId: string, classId: string, input: CreateAttributeInput): Promise<ClassAttribute> {
    const umlClass = await this.loadClass(diagramId, classId);
    const attribute = new ClassAttribute(randomUUID(), classId, input.visibility, input.name, input.type);
    umlClass.addAttribute(attribute);
    await this.classDiagramRepository.createAttribute(attribute);
    return attribute;
  }

  async removeAttribute(diagramId: string, classId: string, attributeId: string): Promise<void> {
    await this.classDiagramRepository.deleteAttribute(diagramId, classId, attributeId);
  }

  async addOperation(diagramId: string, classId: string, input: CreateOperationInput): Promise<ClassOperation> {
    const umlClass = await this.loadClass(diagramId, classId);
    const operation = new ClassOperation(
      randomUUID(),
      classId,
      input.visibility,
      input.name,
      input.parameters,
      input.returnType,
    );
    umlClass.addOperation(operation);
    await this.classDiagramRepository.createOperation(operation);
    return operation;
  }

  async removeOperation(diagramId: string, classId: string, operationId: string): Promise<void> {
    await this.classDiagramRepository.deleteOperation(diagramId, classId, operationId);
  }

  private async loadDiagram(diagramId: string): Promise<ClassDiagram> {
    await ensureDiagramType(this.diagramRepository, diagramId, DiagramType.CLASS);
    const diagram = await this.classDiagramRepository.findFullById(diagramId);
    if (!diagram) {
      throw new DiagramNotFoundError(diagramId);
    }
    return diagram;
  }

  private async loadClass(diagramId: string, classId: string): Promise<UmlClass> {
    const umlClass = (await this.loadDiagram(diagramId)).findClass(classId);
    if (!umlClass) {
      throw new ClassNotFoundError(classId);
    }
    return umlClass;
  }
}
