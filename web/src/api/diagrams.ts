import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./http";
import type { DiagramDetail, DiagramSummary, DiagramType } from "./types";

function listDiagrams(): Promise<DiagramSummary[]> {
  return apiFetch("/diagrams");
}

export interface CreateDiagramPayload {
  title: string;
  type: DiagramType;
}

function createDiagramRequest(payload: CreateDiagramPayload): Promise<DiagramSummary> {
  return apiFetch("/diagrams", { method: "POST", body: JSON.stringify(payload) });
}

function getDiagram(diagramId: string): Promise<DiagramDetail> {
  return apiFetch(`/diagrams/${diagramId}`);
}

function deleteDiagramRequest(diagramId: string): Promise<void> {
  return apiFetch(`/diagrams/${diagramId}`, { method: "DELETE" });
}

export function useDiagramsQuery() {
  return useQuery({ queryKey: ["diagrams"], queryFn: listDiagrams });
}

export function useDiagramQuery(diagramId: string) {
  return useQuery({ queryKey: ["diagrams", diagramId], queryFn: () => getDiagram(diagramId) });
}

export function useCreateDiagramMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createDiagramRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["diagrams"] }),
  });
}

export function useDeleteDiagramMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteDiagramRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["diagrams"] }),
  });
}
