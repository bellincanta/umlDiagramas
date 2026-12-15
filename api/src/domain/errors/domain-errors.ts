export interface ValidationError {
  code: string;
  message: string;
}

export interface ValidationResult {
  ok: boolean;
  errors: ValidationError[];
}

export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainError";
  }
}

export class InvalidRelationshipError extends Error {
  readonly errors: ValidationError[];

  constructor(errors: ValidationError[]) {
    super(errors.map((error) => error.message).join("; "));
    this.name = "InvalidRelationshipError";
    this.errors = errors;
  }
}

/**
 * Violação de uma regra de UML que não é de relacionamento (ex.: nome de
 * classe repetido, identificador com espaço). Responde 422, como
 * InvalidRelationshipError.
 */
export class UmlRuleViolationError extends Error {
  readonly errors: ValidationError[];

  constructor(errors: ValidationError[]) {
    super(errors.map((error) => error.message).join("; "));
    this.name = "UmlRuleViolationError";
    this.errors = errors;
  }
}

export class WrongDiagramTypeError extends DomainError {
  constructor(expected: string) {
    super(`Esta operação só vale para diagramas ${expected}.`);
    this.name = "WrongDiagramTypeError";
  }
}

export class ClassNotFoundError extends DomainError {
  constructor(classId: string) {
    super(`Classe "${classId}" não foi encontrada neste diagrama.`);
    this.name = "ClassNotFoundError";
  }
}

export class DiagramNotFoundError extends DomainError {
  constructor(diagramId: string) {
    super(`Diagrama "${diagramId}" não foi encontrado.`);
    this.name = "DiagramNotFoundError";
  }
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super("E-mail ou senha inválidos.");
    this.name = "InvalidCredentialsError";
  }
}

export class EmailAlreadyInUseError extends Error {
  constructor() {
    super("Já existe uma conta com este e-mail.");
    this.name = "EmailAlreadyInUseError";
  }
}

export class UnauthorizedError extends Error {
  constructor(message = "Autenticação necessária.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}
