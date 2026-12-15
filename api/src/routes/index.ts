import { Router } from "express";
import { createActorController } from "../controllers/actor.controller.js";
import { createAuthController } from "../controllers/auth.controller.js";
import { createClassController } from "../controllers/class.controller.js";
import { createClassRelationshipController } from "../controllers/class-relationship.controller.js";
import { createDiagramController } from "../controllers/diagram.controller.js";
import { createRelationshipController } from "../controllers/relationship.controller.js";
import { createRenderController } from "../controllers/render.controller.js";
import { createUseCaseController } from "../controllers/use-case.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { requireDiagramOwner } from "../middlewares/require-diagram-owner.js";
import { ActorRepository } from "../models/repositories/actor.repository.js";
import { ClassDiagramRepository } from "../models/repositories/class-diagram.repository.js";
import { DiagramRepository } from "../models/repositories/diagram.repository.js";
import { RelationshipRepository } from "../models/repositories/relationship.repository.js";
import { UseCaseRepository } from "../models/repositories/use-case.repository.js";
import { UserRepository } from "../models/repositories/user.repository.js";
import { ActorService } from "../services/actor.service.js";
import { AuthService, authConfigFromEnv } from "../services/auth.service.js";
import { ClassRelationshipService } from "../services/class-relationship.service.js";
import { DiagramService } from "../services/diagram.service.js";
import { RelationshipService } from "../services/relationship.service.js";
import { RenderingService } from "../services/rendering.service.js";
import { UmlClassService } from "../services/uml-class.service.js";
import { UseCaseService } from "../services/use-case.service.js";

export function createApiRouter(): Router {
  const diagramRepository = new DiagramRepository();
  const actorRepository = new ActorRepository();
  const useCaseRepository = new UseCaseRepository();
  const relationshipRepository = new RelationshipRepository();
  const userRepository = new UserRepository();
  const classDiagramRepository = new ClassDiagramRepository();

  const diagramService = new DiagramService(diagramRepository);
  const actorService = new ActorService(actorRepository, diagramRepository);
  const useCaseService = new UseCaseService(useCaseRepository, diagramRepository);
  const relationshipService = new RelationshipService(diagramRepository, relationshipRepository);
  const renderingService = new RenderingService(diagramRepository, classDiagramRepository);
  const umlClassService = new UmlClassService(classDiagramRepository, diagramRepository);
  const classRelationshipService = new ClassRelationshipService(classDiagramRepository, diagramRepository);
  const authService = new AuthService(userRepository, authConfigFromEnv());

  const router = Router();

  router.use("/auth", createAuthController(authService));

  // Tudo abaixo daqui exige um usuário autenticado.
  router.use("/diagrams", authenticate(authService));
  // Qualquer rota de um diagrama específico (/diagrams/:id, atores, casos de
  // uso, relacionamentos, renderização) só vale para o dono do diagrama.
  router.use("/diagrams/:diagramId", requireDiagramOwner(diagramRepository));
  router.use("/diagrams", createDiagramController(diagramService, renderingService));
  router.use("/diagrams/:diagramId/actors", createActorController(actorService));
  router.use("/diagrams/:diagramId/use-cases", createUseCaseController(useCaseService));
  router.use("/diagrams/:diagramId/relationships", createRelationshipController(relationshipService));
  router.use("/diagrams/:diagramId/classes", createClassController(umlClassService));
  router.use("/diagrams/:diagramId/class-relationships", createClassRelationshipController(classRelationshipService));
  router.use("/diagrams/:diagramId/render", createRenderController(renderingService));

  return router;
}
