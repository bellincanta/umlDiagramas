import { z } from "zod";
import { Visibility } from "../domain/classdiagram/class-member.js";

export const createClassSchema = z.object({
  name: z.string().trim().min(1, "O nome da classe é obrigatório."),
  isAbstract: z.boolean().default(false),
});

export const createAttributeSchema = z.object({
  // Por padrão atributos são privados (encapsulamento).
  visibility: z.nativeEnum(Visibility).default(Visibility.PRIVATE),
  name: z.string().trim().min(1, "O nome do atributo é obrigatório."),
  type: z.string().trim().min(1, "O tipo do atributo é obrigatório."),
});

export const createOperationSchema = z.object({
  visibility: z.nativeEnum(Visibility).default(Visibility.PUBLIC),
  name: z.string().trim().min(1, "O nome do método é obrigatório."),
  parameters: z.string().trim().default(""),
  returnType: z.string().trim().default(""),
});
