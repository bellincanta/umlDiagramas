export interface ClassAttributeJsonDto {
  id: string;
  visibility: string;
  name: string;
  type: string;
  notation: string;
}

export interface ClassOperationJsonDto {
  id: string;
  visibility: string;
  name: string;
  parameters: string;
  returnType: string;
  notation: string;
}

export interface UmlClassJsonDto {
  id: string;
  name: string;
  isAbstract: boolean;
  attributes: ClassAttributeJsonDto[];
  operations: ClassOperationJsonDto[];
}

export interface ClassRelationshipJsonDto {
  id: string;
  kind: string;
  sourceId: string;
  targetId: string;
  name?: string;
  sourceMultiplicity?: string;
  targetMultiplicity?: string;
  navigability?: string;
}

export interface ClassDiagramJsonDto {
  type: "CLASS";
  id: string;
  title: string;
  classes: UmlClassJsonDto[];
  relationships: ClassRelationshipJsonDto[];
}

export interface AccessibleClassDto {
  name: string;
  /** Frase de apresentação, ex.: 'Classe "Pessoa", abstrata (não pode ser instanciada).' */
  summary: string;
  attributes: string[];
  operations: string[];
}

export interface ClassDiagramAccessibleDescriptionDto {
  type: "CLASS";
  title: string;
  classes: AccessibleClassDto[];
  relationships: string[];
  plainText: string;
}
