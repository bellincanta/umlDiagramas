import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./http";
import type {
  ClassAttributeDto,
  ClassOperationDto,
  ClassRelationshipDto,
  ClassRelationshipKind,
  Navigability,
  UmlClassDto,
  Visibility,
} from "./types";

export interface CreateClassPayload {
  name: string;
  isAbstract: boolean;
}

export interface CreateAttributePayload {
  classId: string;
  visibility: Visibility;
  name: string;
  type: string;
}

export interface CreateOperationPayload {
  classId: string;
  visibility: Visibility;
  name: string;
  parameters: string;
  returnType: string;
}

export interface CreateClassRelationshipPayload {
  type: ClassRelationshipKind;
  sourceId: string;
  targetId: string;
  name?: string;
  sourceMultiplicity?: string;
  targetMultiplicity?: string;
  navigability?: Navigability;
}

export interface MemberRef {
  classId: string;
  memberId: string;
}

/** Toda alteração recarrega o diagrama e suas renderizações (mesma raiz de queryKey). */
function useDiagramMutation<TPayload, TResult>(diagramId: string, request: (payload: TPayload) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: request,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["diagrams", diagramId] }),
  });
}

export function useCreateClassMutation(diagramId: string) {
  return useDiagramMutation(diagramId, (payload: CreateClassPayload) =>
    apiFetch<UmlClassDto>(`/diagrams/${diagramId}/classes`, { method: "POST", body: JSON.stringify(payload) }),
  );
}

export function useDeleteClassMutation(diagramId: string) {
  return useDiagramMutation(diagramId, (classId: string) =>
    apiFetch<void>(`/diagrams/${diagramId}/classes/${classId}`, { method: "DELETE" }),
  );
}

export function useCreateAttributeMutation(diagramId: string) {
  return useDiagramMutation(diagramId, ({ classId, ...body }: CreateAttributePayload) =>
    apiFetch<ClassAttributeDto>(`/diagrams/${diagramId}/classes/${classId}/attributes`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
}

export function useDeleteAttributeMutation(diagramId: string) {
  return useDiagramMutation(diagramId, ({ classId, memberId }: MemberRef) =>
    apiFetch<void>(`/diagrams/${diagramId}/classes/${classId}/attributes/${memberId}`, { method: "DELETE" }),
  );
}

export function useCreateOperationMutation(diagramId: string) {
  return useDiagramMutation(diagramId, ({ classId, ...body }: CreateOperationPayload) =>
    apiFetch<ClassOperationDto>(`/diagrams/${diagramId}/classes/${classId}/operations`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
}

export function useDeleteOperationMutation(diagramId: string) {
  return useDiagramMutation(diagramId, ({ classId, memberId }: MemberRef) =>
    apiFetch<void>(`/diagrams/${diagramId}/classes/${classId}/operations/${memberId}`, { method: "DELETE" }),
  );
}

export function useCreateClassRelationshipMutation(diagramId: string) {
  return useDiagramMutation(diagramId, (payload: CreateClassRelationshipPayload) =>
    apiFetch<ClassRelationshipDto>(`/diagrams/${diagramId}/class-relationships`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  );
}

export function useDeleteClassRelationshipMutation(diagramId: string) {
  return useDiagramMutation(diagramId, (relationshipId: string) =>
    apiFetch<void>(`/diagrams/${diagramId}/class-relationships/${relationshipId}`, { method: "DELETE" }),
  );
}
