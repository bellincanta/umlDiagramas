import type { DiagramType } from "./types";

export interface DiagramTypeInfo {
  type: DiagramType;
  /** Nome no plural, para títulos ("Diagramas de Classes"). */
  title: string;
  /** Nome no singular, para frases ("diagrama de classes"). */
  singular: string;
  description: string;
  path: string;
}

/** Tipos de diagrama oferecidos no menu inicial, na ordem em que aparecem. */
export const DIAGRAM_TYPES: DiagramTypeInfo[] = [
  {
    type: "USE_CASE",
    title: "Diagramas de Casos de Uso",
    singular: "diagrama de casos de uso",
    description: "Descreve as funcionalidades do sistema (casos de uso) e quem as utiliza (atores).",
    path: "/use-case-diagrams",
  },
  {
    type: "CLASS",
    title: "Diagramas de Classes",
    singular: "diagrama de classes",
    description: "Descreve as classes do sistema, seus atributos e métodos, e como elas se relacionam.",
    path: "/class-diagrams",
  },
];

export function diagramTypeInfo(type: DiagramType): DiagramTypeInfo {
  return DIAGRAM_TYPES.find((info) => info.type === type)!;
}
