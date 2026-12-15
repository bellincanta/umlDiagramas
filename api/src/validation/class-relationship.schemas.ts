import { z } from "zod";
import { Navigability } from "../domain/classdiagram/relationship/class-association.js";
import { ClassRelationshipKind } from "../domain/classdiagram/relationship/class-relationship.js";

// Texto vazio equivale a "não informado".
const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

export const createClassRelationshipSchema = z
  .object({
    type: z.nativeEnum(ClassRelationshipKind),
    sourceId: z.string().trim().min(1, "sourceId é obrigatório."),
    targetId: z.string().trim().min(1, "targetId é obrigatório."),
    name: optionalText,
    sourceMultiplicity: optionalText,
    targetMultiplicity: optionalText,
    navigability: z.nativeEnum(Navigability).optional(),
  })
  .superRefine((value, ctx) => {
    if (
      value.type === ClassRelationshipKind.GENERALIZATION &&
      (value.name || value.sourceMultiplicity || value.targetMultiplicity)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Generalização é um relacionamento entre classes: não tem nome nem multiplicidade.",
      });
    }
    if (value.type !== ClassRelationshipKind.ASSOCIATION && value.navigability) {
      ctx.addIssue({
        code: "custom",
        path: ["navigability"],
        message: "Navegabilidade só se aplica à associação.",
      });
    }
  });
