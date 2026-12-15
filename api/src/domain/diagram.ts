export enum DiagramType {
  USE_CASE = "USE_CASE",
  CLASS = "CLASS",
}

/** Ponto de extensão para os tipos de diagrama (casos de uso, classes...). */
export abstract class Diagram {
  readonly id: string;
  readonly title: string;

  protected constructor(id: string, title: string) {
    this.id = id;
    this.title = title;
  }

  abstract readonly diagramType: DiagramType;
}
