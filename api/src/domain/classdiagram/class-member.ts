import { DomainError } from "../errors/domain-errors.js";
import { assertIdentifier } from "./identifier.js";

export enum Visibility {
  PUBLIC = "PUBLIC",
  PRIVATE = "PRIVATE",
  PROTECTED = "PROTECTED",
  PACKAGE = "PACKAGE",
}

export const VISIBILITY_SYMBOL: Record<Visibility, string> = {
  [Visibility.PUBLIC]: "+",
  [Visibility.PRIVATE]: "-",
  [Visibility.PROTECTED]: "#",
  [Visibility.PACKAGE]: "~",
};

export const VISIBILITY_WORD: Record<Visibility, string> = {
  [Visibility.PUBLIC]: "público",
  [Visibility.PRIVATE]: "privado",
  [Visibility.PROTECTED]: "protegido",
  [Visibility.PACKAGE]: "de pacote",
};

/** Atributo: o estado do objeto. Notação `visibilidade nome : Tipo`. */
export class ClassAttribute {
  constructor(
    readonly id: string,
    readonly classId: string,
    readonly visibility: Visibility,
    readonly name: string,
    readonly type: string,
  ) {
    assertIdentifier(name, "atributo", "dataNascimento");
    if (!type.trim()) {
      throw new DomainError("O tipo do atributo é obrigatório (ex.: String, int, Date).");
    }
  }

  get notation(): string {
    return `${VISIBILITY_SYMBOL[this.visibility]} ${this.name} : ${this.type}`;
  }
}

/** Método (operação): o comportamento do objeto. Notação `visibilidade nome(parâmetros) : TipoRetorno`. */
export class ClassOperation {
  constructor(
    readonly id: string,
    readonly classId: string,
    readonly visibility: Visibility,
    readonly name: string,
    readonly parameters: string,
    /** Vazio quando não há tipo de retorno (ex.: construtores). */
    readonly returnType: string,
  ) {
    assertIdentifier(name, "método", "calcularTotal");
  }

  get notation(): string {
    const signature = `${VISIBILITY_SYMBOL[this.visibility]} ${this.name}(${this.parameters})`;
    return this.returnType ? `${signature} : ${this.returnType}` : signature;
  }
}
