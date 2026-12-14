import type { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../domain/errors/domain-errors.js";
import type { AuthenticatedUser, AuthService } from "../services/auth.service.js";

/**
 * Exige um header `Authorization: Bearer <token>` válido e deixa o usuário
 * autenticado disponível em `res.locals.user` para os handlers seguintes.
 */
export function authenticate(authService: AuthService) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const [scheme, token] = (req.headers.authorization ?? "").split(" ");
    if (scheme !== "Bearer" || !token) {
      throw new UnauthorizedError();
    }
    res.locals["user"] = await authService.verifyToken(token);
    next();
  };
}

/** Usuário autenticado pelo middleware `authenticate` para esta requisição. */
export function currentUser(res: Response): AuthenticatedUser {
  const user = res.locals["user"] as AuthenticatedUser | undefined;
  if (!user) {
    throw new UnauthorizedError();
  }
  return user;
}
