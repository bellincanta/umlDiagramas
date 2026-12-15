import { DiagramElement } from "../diagram-element.js";
import { UmlRuleViolationError } from "../errors/domain-errors.js";
import type { ClassAttribute, ClassOperation } from "./class-member.js";
import { assertIdentifier } from "./identifier.js";

/** Classe UML: retângulo com três compartimentos (nome, atributos, métodos). */
export class UmlClass extends DiagramElement {
  readonly isAbstract: boolean;
  private readonly attributeList: ClassAttribute[] = [];
  private readonly operationList: ClassOperation[] = [];

  constructor(id: string, name: string, diagramId: string, isAbstract = false) {
    super(id, name, diagramId);
    assertIdentifier(name, "classe", "PedidoExame");
    this.isAbstract = isAbstract;
  }

  get attributes(): readonly ClassAttribute[] {
    return [...this.attributeList];
  }

  get operations(): readonly ClassOperation[] {
    return [...this.operationList];
  }

  addAttribute(attribute: ClassAttribute): void {
    if (this.attributeList.some((existing) => existing.name === attribute.name)) {
      throw new UmlRuleViolationError([
        {
          code: "DUPLICATE_ATTRIBUTE",
          message: `A classe "${this.name}" já tem um atributo chamado "${attribute.name}".`,
        },
      ]);
    }
    this.attributeList.push(attribute);
  }

  // Métodos podem repetir o nome (sobrecarga), por isso não há checagem aqui.
  addOperation(operation: ClassOperation): void {
    this.operationList.push(operation);
  }
}
