import type { ClassDiagramDetail, ClassRelationshipDto, ClassRelationshipKind, Visibility } from "../api/types";

/** Ordem das opções: privado primeiro, pois atributos devem ser privados por padrão. */
export const VISIBILITY_OPTIONS: { value: Visibility; label: string; word: string }[] = [
  { value: "PRIVATE", label: "Privado ( - ): somente a própria classe", word: "privado" },
  { value: "PUBLIC", label: "Público ( + ): qualquer classe", word: "público" },
  { value: "PROTECTED", label: "Protegido ( # ): a própria classe e suas subclasses", word: "protegido" },
  { value: "PACKAGE", label: "Pacote ( ~ ): classes do mesmo pacote", word: "de pacote" },
];

export function visibilityWord(visibility: Visibility): string {
  return VISIBILITY_OPTIONS.find((option) => option.value === visibility)!.word;
}

export const CLASS_RELATIONSHIP_LABELS: Record<ClassRelationshipKind, string> = {
  ASSOCIATION: "Associação: uma classe usa a outra",
  AGGREGATION: "Agregação: todo e parte, a parte pode existir sem o todo",
  COMPOSITION: "Composição: todo e parte, a parte não existe sem o todo",
  GENERALIZATION: "Generalização (herança): uma classe é um tipo da outra",
};

export function className(diagram: ClassDiagramDetail, classId: string): string {
  return diagram.classes.find((umlClass) => umlClass.id === classId)?.name ?? classId;
}

/** Rótulo curto, sem símbolos, para a lista de relacionamentos cadastrados. */
export function describeClassRelationship(diagram: ClassDiagramDetail, relationship: ClassRelationshipDto): string {
  const source = className(diagram, relationship.sourceId);
  const target = className(diagram, relationship.targetId);
  const name = relationship.name ? ` "${relationship.name}"` : "";
  const multiplicities =
    relationship.sourceMultiplicity || relationship.targetMultiplicity
      ? ` (multiplicidade: ${source} ${relationship.sourceMultiplicity ?? "não informada"}, ${target} ${relationship.targetMultiplicity ?? "não informada"})`
      : "";

  switch (relationship.kind) {
    case "ASSOCIATION":
      return relationship.sourceId === relationship.targetId
        ? `Associação reflexiva${name} em ${source}${multiplicities}`
        : `Associação${name} entre ${source} e ${target}${multiplicities}`;
    case "AGGREGATION":
      return `Agregação${name}: ${source} (todo) e ${target} (parte)${multiplicities}`;
    case "COMPOSITION":
      return `Composição${name}: ${source} (todo) e ${target} (parte)${multiplicities}`;
    case "GENERALIZATION":
      return `Generalização: ${source} é um tipo de ${target}`;
  }
}
