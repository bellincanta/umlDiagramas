import type { ClassDiagram } from "../../domain/classdiagram/class-diagram.js";
import { type ClassAttribute, type ClassOperation, VISIBILITY_WORD } from "../../domain/classdiagram/class-member.js";
import type { Multiplicity } from "../../domain/classdiagram/multiplicity.js";
import type { Aggregation } from "../../domain/classdiagram/relationship/aggregation.js";
import { type ClassAssociation, Navigability } from "../../domain/classdiagram/relationship/class-association.js";
import type { ClassGeneralization } from "../../domain/classdiagram/relationship/class-generalization.js";
import type { ClassRelationshipVisitor } from "../../domain/classdiagram/relationship/class-relationship-visitor.js";
import type { Composition } from "../../domain/classdiagram/relationship/composition.js";
import type { RelationshipWithEnds } from "../../domain/classdiagram/relationship/relationship-with-ends.js";
import type { UmlClass } from "../../domain/classdiagram/uml-class.js";
import type { AccessibleClassDto, ClassDiagramAccessibleDescriptionDto } from "../dto/class-diagram.dto.js";

/**
 * Descrição em português do diagrama de classes, para leitor de tela: leitura
 * sequencial (título -> classes com atributos e métodos -> relacionamentos),
 * uma frase completa por item. Símbolos da notação (+, -, ◆...) são ditos por
 * extenso; a notação UML aparece entre parênteses para o aluno aprendê-la.
 */
export class ClassDiagramAccessibleTextRenderer implements ClassRelationshipVisitor<string> {
  render(diagram: ClassDiagram): ClassDiagramAccessibleDescriptionDto {
    const classes = diagram.classes.map((umlClass) => this.describeClass(umlClass));
    const relationships = diagram.relationships.map((relationship) => relationship.accept(this));

    return {
      type: "CLASS",
      title: diagram.title,
      classes,
      relationships,
      plainText: this.toPlainText(diagram.title, classes, relationships),
    };
  }

  visitAssociation(relationship: ClassAssociation): string {
    const label = relationship.name ? `Associação "${relationship.name}"` : "Associação";
    const source = relationship.source.name;
    const target = relationship.target.name;

    const sentences = relationship.isReflexive
      ? [`${label} reflexiva: a classe "${source}" se relaciona com ela mesma.`]
      : [`${label} entre "${source}" e "${target}".`];

    sentences.push(...this.multiplicitySentences(relationship, "se relaciona com"));

    switch (relationship.navigability) {
      case Navigability.SOURCE_TO_TARGET:
        sentences.push(this.navigabilitySentence(source, target));
        break;
      case Navigability.TARGET_TO_SOURCE:
        sentences.push(this.navigabilitySentence(target, source));
        break;
      case Navigability.BIDIRECTIONAL:
        sentences.push("Navegabilidade bidirecional: as duas classes se conhecem.");
        break;
      default:
        break;
    }

    return sentences.join(" ");
  }

  visitAggregation(relationship: Aggregation): string {
    return [
      `Agregação${this.nameSuffix(relationship)}: "${relationship.source.name}" (todo) é formado por "${relationship.target.name}" (parte). A parte pode existir sem o todo.`,
      ...this.multiplicitySentences(relationship, "tem"),
    ].join(" ");
  }

  visitComposition(relationship: Composition): string {
    return [
      `Composição${this.nameSuffix(relationship)}: "${relationship.source.name}" (todo) é composto por "${relationship.target.name}" (parte). A parte não existe sem o todo: se o todo for destruído, a parte também é.`,
      ...this.multiplicitySentences(relationship, "tem"),
    ].join(" ");
  }

  visitGeneralization(relationship: ClassGeneralization): string {
    const subclass = relationship.source.name;
    const superclass = relationship.target.name;
    return `Generalização: "${subclass}" é um tipo de "${superclass}". "${subclass}" é subclasse de "${superclass}" e herda seus atributos e métodos.`;
  }

  private describeClass(umlClass: UmlClass): AccessibleClassDto {
    return {
      name: umlClass.name,
      summary: umlClass.isAbstract
        ? `Classe "${umlClass.name}", abstrata (não pode ser instanciada).`
        : `Classe "${umlClass.name}".`,
      attributes: umlClass.attributes.map((attribute) => this.describeAttribute(attribute)),
      operations: umlClass.operations.map((operation) => this.describeOperation(operation)),
    };
  }

  private describeAttribute(attribute: ClassAttribute): string {
    return `${attribute.name}: atributo ${VISIBILITY_WORD[attribute.visibility]} do tipo ${attribute.type}. Notação UML: ${attribute.notation}`;
  }

  private describeOperation(operation: ClassOperation): string {
    const parameters = operation.parameters ? `recebe ${operation.parameters}` : "sem parâmetros";
    const returns = !operation.returnType
      ? "sem tipo de retorno"
      : operation.returnType === "void"
        ? "não retorna valor"
        : `retorna ${operation.returnType}`;
    return `${operation.name}: método ${VISIBILITY_WORD[operation.visibility]}, ${parameters}, ${returns}. Notação UML: ${operation.notation}`;
  }

  /**
   * A multiplicidade fica do lado oposto de quem "pergunta": a do destino diz
   * com quantos destinos cada origem se relaciona, e vice-versa.
   */
  private multiplicitySentences(relationship: RelationshipWithEnds, verb: string): string[] {
    const sentences: string[] = [];
    const source = relationship.source.name;
    const target = relationship.target.name;
    const targetEnd = relationship.parsedTargetMultiplicity;
    const sourceEnd = relationship.parsedSourceMultiplicity;

    if (targetEnd) {
      sentences.push(`Cada objeto "${source}" ${verb} ${this.amount(targetEnd)} objeto(s) "${target}".`);
    }
    if (sourceEnd) {
      sentences.push(`Cada objeto "${target}" se relaciona com ${this.amount(sourceEnd)} objeto(s) "${source}".`);
    }
    return sentences;
  }

  private amount(multiplicity: Multiplicity): string {
    return `${multiplicity.describe()} (multiplicidade ${multiplicity.toString()})`;
  }

  private navigabilitySentence(knows: string, known: string): string {
    return `Navegabilidade: "${knows}" conhece "${known}", mas "${known}" não conhece "${knows}".`;
  }

  private nameSuffix(relationship: RelationshipWithEnds): string {
    return relationship.name ? ` "${relationship.name}"` : "";
  }

  private toPlainText(title: string, classes: AccessibleClassDto[], relationships: string[]): string {
    const lines: string[] = [`Diagrama de Classes: "${title}"`, ""];

    lines.push(`Classes (${classes.length}):`);
    if (classes.length === 0) {
      lines.push("Nenhuma classe cadastrada.");
    }
    classes.forEach((umlClass, i) => {
      lines.push(`${i + 1}. ${umlClass.summary}`);
      lines.push(`   Atributos (${umlClass.attributes.length}):`);
      lines.push(...(umlClass.attributes.length > 0 ? umlClass.attributes.map((a) => `   - ${a}`) : ["   Nenhum atributo."]));
      lines.push(`   Métodos (${umlClass.operations.length}):`);
      lines.push(...(umlClass.operations.length > 0 ? umlClass.operations.map((o) => `   - ${o}`) : ["   Nenhum método."]));
    });
    lines.push("");

    lines.push(`Relacionamentos (${relationships.length}):`);
    lines.push(
      ...(relationships.length > 0
        ? relationships.map((sentence, i) => `${i + 1}. ${sentence}`)
        : ["Nenhum relacionamento cadastrado."]),
    );
    lines.push("");

    lines.push("Fim da descrição do diagrama.");

    return lines.join("\n");
  }
}
