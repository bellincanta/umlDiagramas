import { useLiveAnnouncer } from "../accessibility/LiveAnnouncerContext";
import {
  useDeleteAttributeMutation,
  useDeleteClassMutation,
  useDeleteClassRelationshipMutation,
  useDeleteOperationMutation,
} from "../api/classes";
import { ApiError } from "../api/http";
import type { ClassDiagramDetail } from "../api/types";
import { AccessibleDescriptionPanel } from "../components/AccessibleDescriptionPanel";
import { AttributeForm } from "../components/AttributeForm";
import { ClassForm } from "../components/ClassForm";
import { ClassList } from "../components/ClassList";
import { ClassRelationshipForm } from "../components/ClassRelationshipForm";
import { className, describeClassRelationship } from "../components/classDiagramLabels";
import { DiagramSvgViewer } from "../components/DiagramSvgViewer";
import { ElementList } from "../components/ElementList";
import { OperationForm } from "../components/OperationForm";
import { EditorHeader } from "./EditorHeader";

export function ClassDiagramEditor({ diagram }: { diagram: ClassDiagramDetail }) {
  const diagramId = diagram.id;
  const { announce } = useLiveAnnouncer();
  const deleteClass = useDeleteClassMutation(diagramId);
  const deleteAttribute = useDeleteAttributeMutation(diagramId);
  const deleteOperation = useDeleteOperationMutation(diagramId);
  const deleteRelationship = useDeleteClassRelationshipMutation(diagramId);

  async function run(action: () => Promise<unknown>, success: string, failure: string): Promise<void> {
    try {
      await action();
      announce(success);
    } catch (err) {
      announce(`${failure}: ${err instanceof ApiError ? err.message : "erro desconhecido"}`);
    }
  }

  function handleDeleteClass(classId: string) {
    const name = className(diagram, classId);
    return run(() => deleteClass.mutateAsync(classId), `Classe "${name}" removida.`, "Erro ao remover classe");
  }

  function handleDeleteAttribute(classId: string, attributeId: string) {
    const umlClass = diagram.classes.find((candidate) => candidate.id === classId);
    const attribute = umlClass?.attributes.find((candidate) => candidate.id === attributeId);
    return run(
      () => deleteAttribute.mutateAsync({ classId, memberId: attributeId }),
      `Atributo "${attribute?.name ?? ""}" removido da classe "${umlClass?.name ?? ""}".`,
      "Erro ao remover atributo",
    );
  }

  function handleDeleteOperation(classId: string, operationId: string) {
    const umlClass = diagram.classes.find((candidate) => candidate.id === classId);
    const operation = umlClass?.operations.find((candidate) => candidate.id === operationId);
    return run(
      () => deleteOperation.mutateAsync({ classId, memberId: operationId }),
      `Método "${operation?.name ?? ""}" removido da classe "${umlClass?.name ?? ""}".`,
      "Erro ao remover método",
    );
  }

  function handleDeleteRelationship(relationshipId: string) {
    return run(() => deleteRelationship.mutateAsync(relationshipId), "Relacionamento removido.", "Erro ao remover relacionamento");
  }

  return (
    <main id="main-content">
      <EditorHeader title={diagram.title} type="CLASS" />

      <h2>Montar o diagrama</h2>
      <ClassForm diagramId={diagramId} />
      <AttributeForm diagramId={diagramId} classes={diagram.classes} />
      <OperationForm diagramId={diagramId} classes={diagram.classes} />
      <ClassRelationshipForm diagramId={diagramId} diagram={diagram} />

      <ClassList
        classes={diagram.classes}
        onDeleteClass={handleDeleteClass}
        onDeleteAttribute={handleDeleteAttribute}
        onDeleteOperation={handleDeleteOperation}
      />
      <ElementList
        heading="Relacionamentos cadastrados"
        emptyMessage="Nenhum relacionamento cadastrado."
        items={diagram.relationships.map((relationship) => ({
          id: relationship.id,
          label: describeClassRelationship(diagram, relationship),
        }))}
        onDelete={handleDeleteRelationship}
      />

      <h2>Resultado</h2>
      <AccessibleDescriptionPanel diagramId={diagramId} />
      <DiagramSvgViewer diagramId={diagramId} title={diagram.title} />
    </main>
  );
}
