import { useParams } from "react-router-dom";
import { useDiagramQuery } from "../api/diagrams";
import { ClassDiagramEditor } from "./ClassDiagramEditor";
import { UseCaseDiagramEditor } from "./UseCaseDiagramEditor";

/** Carrega o diagrama e abre o editor correspondente ao tipo dele. */
export function DiagramEditorPage() {
  const { diagramId } = useParams<{ diagramId: string }>();
  const { data: diagram, isLoading, isError } = useDiagramQuery(diagramId ?? "");

  if (!diagramId) {
    return <p role="alert">Diagrama não especificado.</p>;
  }

  if (isLoading) {
    return <p>Carregando diagrama...</p>;
  }

  if (isError || !diagram) {
    return <p role="alert">Não foi possível carregar este diagrama.</p>;
  }

  return diagram.type === "CLASS" ? <ClassDiagramEditor diagram={diagram} /> : <UseCaseDiagramEditor diagram={diagram} />;
}
