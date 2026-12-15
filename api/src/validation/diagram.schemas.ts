import { z } from "zod";
import { DiagramType } from "../domain/diagram.js";

export const createDiagramSchema = z.object({
  title: z.string().trim().min(1, "O título do diagrama é obrigatório."),
  // Sem `type`, mantém o comportamento anterior: diagrama de casos de uso.
  type: z.nativeEnum(DiagramType).default(DiagramType.USE_CASE),
});
