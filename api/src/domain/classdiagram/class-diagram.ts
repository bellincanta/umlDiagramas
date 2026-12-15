import { Diagram, DiagramType } from "../diagram.js";
import { InvalidRelationshipError, UmlRuleViolationError } from "../errors/domain-errors.js";
import { type ClassRelationship, ClassRelationshipKind } from "./relationship/class-relationship.js";
import type {
  ClassDiagramContext,
  ClassRelationshipRuleEngine,
} from "./relationship/class-relationship-rule-engine.js";
import { RelationshipWithEnds } from "./relationship/relationship-with-ends.js";
import type { UmlClass } from "./uml-class.js";

export class ClassDiagram extends Diagram implements ClassDiagramContext {
  readonly diagramType = DiagramType.CLASS;

  private readonly classesById = new Map<string, UmlClass>();
  private readonly relationshipList: ClassRelationship[] = [];

  constructor(id: string, title: string) {
    super(id, title);
  }

  get classes(): readonly UmlClass[] {
    return [...this.classesById.values()];
  }

  get relationships(): readonly ClassRelationship[] {
    return [...this.relationshipList];
  }

  /** Nomes de classe são únicos no diagrama (sem diferenciar maiúsculas). */
  addClass(umlClass: UmlClass): void {
    const lowerName = umlClass.name.toLowerCase();
    if (this.classes.some((existing) => existing.name.toLowerCase() === lowerName)) {
      throw new UmlRuleViolationError([
        { code: "DUPLICATE_CLASS_NAME", message: `Já existe uma classe chamada "${umlClass.name}" neste diagrama.` },
      ]);
    }
    this.classesById.set(umlClass.id, umlClass);
  }

  findClass(classId: string): UmlClass | undefined {
    return this.classesById.get(classId);
  }

  hasClass(classId: string): boolean {
    return this.classesById.has(classId);
  }

  /** Reconstrói um relacionamento já validado anteriormente (ex.: vindo da persistência). */
  restoreRelationship(relationship: ClassRelationship): void {
    this.relationshipList.push(relationship);
  }

  /** Valida e adiciona um relacionamento novo. Lança InvalidRelationshipError se inválido. */
  addRelationship(relationship: ClassRelationship, ruleEngine: ClassRelationshipRuleEngine): void {
    const result = ruleEngine.validate(relationship, this);
    if (!result.ok) {
      throw new InvalidRelationshipError(result.errors);
    }
    this.relationshipList.push(relationship);
  }

  hasDuplicateRelationship(relationship: ClassRelationship): boolean {
    return this.relationshipList.some(
      (existing) =>
        existing.kind === relationship.kind &&
        existing.source.id === relationship.source.id &&
        existing.target.id === relationship.target.id &&
        // Duas associações entre as mesmas classes são válidas se tiverem nomes
        // diferentes (ex.: Pessoa "mora em" Cidade e Pessoa "nasceu em" Cidade).
        nameOf(existing) === nameOf(relationship),
    );
  }

  /** Superclasses diretas de uma classe. */
  superclassesOf(classId: string): UmlClass[] {
    return this.relationshipList
      .filter((r) => r.kind === ClassRelationshipKind.GENERALIZATION && r.source.id === classId)
      .map((r) => r.target);
  }

  isSubclassOf(classId: string, ancestorId: string): boolean {
    const visited = new Set<string>();
    const pending = [classId];
    while (pending.length > 0) {
      const current = pending.pop()!;
      if (visited.has(current)) continue;
      visited.add(current);
      for (const superclass of this.superclassesOf(current)) {
        if (superclass.id === ancestorId) return true;
        pending.push(superclass.id);
      }
    }
    return false;
  }
}

function nameOf(relationship: ClassRelationship): string {
  return relationship instanceof RelationshipWithEnds ? (relationship.name ?? "").toLowerCase() : "";
}
