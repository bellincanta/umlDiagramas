export type RelationshipKind = "ASSOCIATION" | "GENERALIZATION" | "INCLUDE" | "EXTEND";
export type AssociationDirection = "TO_USE_CASE" | "TO_ACTOR" | "UNDIRECTED";
export type ElementType = "ACTOR" | "USE_CASE";
export type DiagramType = "USE_CASE" | "CLASS";

export interface DiagramSummary {
  id: string;
  title: string;
  type: DiagramType;
  createdAt: string;
  updatedAt: string;
}

export interface ElementDto {
  id: string;
  name: string;
}

export interface RelationshipDto {
  id: string;
  kind: RelationshipKind;
  sourceId: string;
  sourceType: ElementType;
  targetId: string;
  targetType: ElementType;
  direction?: AssociationDirection;
  condition?: string;
}

export interface UseCaseDiagramDetail {
  type: "USE_CASE";
  id: string;
  title: string;
  actors: ElementDto[];
  useCases: ElementDto[];
  relationships: RelationshipDto[];
}

export interface UseCaseAccessibleDescription {
  type: "USE_CASE";
  title: string;
  actors: string[];
  useCases: string[];
  relationships: string[];
  plainText: string;
}

// ── Diagrama de Classes ──────────────────────────────────────────────────────

export type Visibility = "PUBLIC" | "PRIVATE" | "PROTECTED" | "PACKAGE";
export type ClassRelationshipKind = "ASSOCIATION" | "AGGREGATION" | "COMPOSITION" | "GENERALIZATION";
export type Navigability = "NONE" | "SOURCE_TO_TARGET" | "TARGET_TO_SOURCE" | "BIDIRECTIONAL";

export interface ClassAttributeDto {
  id: string;
  visibility: Visibility;
  name: string;
  type: string;
  notation: string;
}

export interface ClassOperationDto {
  id: string;
  visibility: Visibility;
  name: string;
  parameters: string;
  returnType: string;
  notation: string;
}

export interface UmlClassDto {
  id: string;
  name: string;
  isAbstract: boolean;
  attributes: ClassAttributeDto[];
  operations: ClassOperationDto[];
}

export interface ClassRelationshipDto {
  id: string;
  kind: ClassRelationshipKind;
  sourceId: string;
  targetId: string;
  name?: string;
  sourceMultiplicity?: string;
  targetMultiplicity?: string;
  navigability?: Navigability;
}

export interface ClassDiagramDetail {
  type: "CLASS";
  id: string;
  title: string;
  classes: UmlClassDto[];
  relationships: ClassRelationshipDto[];
}

export interface AccessibleClass {
  name: string;
  summary: string;
  attributes: string[];
  operations: string[];
}

export interface ClassAccessibleDescription {
  type: "CLASS";
  title: string;
  classes: AccessibleClass[];
  relationships: string[];
  plainText: string;
}

export type DiagramDetail = UseCaseDiagramDetail | ClassDiagramDetail;
export type AccessibleDescription = UseCaseAccessibleDescription | ClassAccessibleDescription;

export interface ApiErrorItem {
  code?: string;
  message: string;
  path?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}
