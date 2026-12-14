import { Router } from "express";
import { authenticate, currentUser } from "../middlewares/authenticate.js";
import { validateBody } from "../middlewares/validate-body.js";
import type { AuthService } from "../services/auth.service.js";
import { loginSchema, registerSchema } from "../validation/auth.schemas.js";

export function createAuthController(authService: AuthService): Router {
  const router = Router();

  router.post("/register", validateBody(registerSchema), async (req, res) => {
    const result = await authService.register(req.body.name, req.body.email, req.body.password);
    res.status(201).json(result);
  });

  router.post("/login", validateBody(loginSchema), async (req, res) => {
    const result = await authService.login(req.body.email, req.body.password);
    res.json(result);
  });

  router.get("/me", authenticate(authService), (_req, res) => {
    res.json(currentUser(res));
  });

  return router;
}
