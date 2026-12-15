import type { NextFunction, Request, Response } from "express";
import {
  ClassNotFoundError,
  DiagramNotFoundError,
  DomainError,
  EmailAlreadyInUseError,
  InvalidCredentialsError,
  InvalidRelationshipError,
  UmlRuleViolationError,
  UnauthorizedError,
  WrongDiagramTypeError,
} from "../domain/errors/domain-errors.js";

/**
 * Converte erros de domínio em respostas HTTP. 422 é usado para violações de
 * regras semânticas de UML (payload bem formado, mas inválido para o
 * diagrama); 400 é reservado para erros de formato (ver validate-body.ts).
 */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof InvalidRelationshipError || err instanceof UmlRuleViolationError) {
    res.status(422).json({ errors: err.errors });
    return;
  }

  if (err instanceof InvalidCredentialsError) {
    res.status(401).json({ errors: [{ code: "INVALID_CREDENTIALS", message: err.message }] });
    return;
  }

  if (err instanceof EmailAlreadyInUseError) {
    res.status(409).json({ errors: [{ code: "EMAIL_ALREADY_IN_USE", message: err.message }] });
    return;
  }

  if (err instanceof UnauthorizedError) {
    res.status(401).json({ errors: [{ code: "UNAUTHORIZED", message: err.message }] });
    return;
  }

  if (err instanceof DiagramNotFoundError) {
    res.status(404).json({ errors: [{ code: "DIAGRAM_NOT_FOUND", message: err.message }] });
    return;
  }

  if (err instanceof WrongDiagramTypeError) {
    res.status(400).json({ errors: [{ code: "WRONG_DIAGRAM_TYPE", message: err.message }] });
    return;
  }

  if (err instanceof ClassNotFoundError) {
    res.status(404).json({ errors: [{ code: "CLASS_NOT_FOUND", message: err.message }] });
    return;
  }

  if (err instanceof DomainError) {
    res.status(400).json({ errors: [{ code: "DOMAIN_ERROR", message: err.message }] });
    return;
  }

  if (isPrismaNotFoundError(err)) {
    res.status(404).json({ errors: [{ code: "NOT_FOUND", message: "Recurso não encontrado." }] });
    return;
  }

  console.error(err);
  res.status(500).json({ errors: [{ code: "INTERNAL_ERROR", message: "Erro interno do servidor." }] });
}

function isPrismaNotFoundError(err: unknown): boolean {
  return typeof err === "object" && err !== null && "code" in err && (err as { code?: string }).code === "P2025";
}
