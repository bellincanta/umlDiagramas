import { UmlRuleViolationError } from "../errors/domain-errors.js";

// Letras (inclusive acentuadas), dígitos, "_" e "$", sem começar por dígito —
// o mesmo que um identificador Java aceita.
const IDENTIFIER = /^[\p{L}_$][\p{L}\p{N}_$]*$/u;

/**
 * Nomes de classes, atributos e métodos viram identificadores no código, por
 * isso não podem ter espaços nem começar com número.
 */
export function assertIdentifier(name: string, what: string, example: string): void {
  if (!IDENTIFIER.test(name)) {
    throw new UmlRuleViolationError([
      {
        code: "INVALID_IDENTIFIER",
        message: `Nome de ${what} inválido: "${name}". Use letras e números, sem espaços e sem começar com número (ex.: ${example}).`,
      },
    ]);
  }
}
