import { describe, expect, it } from "vitest";
import { ClassDiagram } from "../../../src/domain/classdiagram/class-diagram.js";
import { ClassAttribute, ClassOperation, Visibility } from "../../../src/domain/classdiagram/class-member.js";
import { Aggregation } from "../../../src/domain/classdiagram/relationship/aggregation.js";
import { ClassAssociation, Navigability } from "../../../src/domain/classdiagram/relationship/class-association.js";
import { ClassGeneralization } from "../../../src/domain/classdiagram/relationship/class-generalization.js";
import { ClassRelationshipRuleEngine } from "../../../src/domain/classdiagram/relationship/class-relationship-rule-engine.js";
import { Composition } from "../../../src/domain/classdiagram/relationship/composition.js";
import { UmlClass } from "../../../src/domain/classdiagram/uml-class.js";
import { ClassDiagramAccessibleTextRenderer } from "../../../src/views/renderers/class-diagram-accessible-text-renderer.js";
import { ClassDiagramJsonRenderer } from "../../../src/views/renderers/class-diagram-json-renderer.js";
import { ClassDiagramSvgRenderer } from "../../../src/views/renderers/class-diagram-svg-renderer.js";

const D = "d1";

/** Exemplo inspirado no material: laboratório de exames. */
function laboratorio(): ClassDiagram {
  const engine = new ClassRelationshipRuleEngine();
  const diagram = new ClassDiagram(D, "Laboratório");
  const pessoa = new UmlClass("pessoa", "Pessoa", D, true);
  const paciente = new UmlClass("paciente", "Paciente", D);
  const pedido = new UmlClass("pedido", "PedidoExame", D);
  const item = new UmlClass("item", "ItemPedido", D);
  const convenio = new UmlClass("convenio", "Convenio", D);
  const funcionario = new UmlClass("func", "Funcionario", D);
  for (const c of [pessoa, paciente, pedido, item, convenio, funcionario]) diagram.addClass(c);

  pessoa.addAttribute(new ClassAttribute("a1", "pessoa", Visibility.PRIVATE, "nome", "String"));
  paciente.addOperation(new ClassOperation("o1", "paciente", Visibility.PUBLIC, "calcularIdade", "", "int"));
  paciente.addOperation(new ClassOperation("o2", "paciente", Visibility.PUBLIC, "agendar", "data: Date", "void"));

  diagram.addRelationship(new ClassGeneralization("g1", D, paciente, pessoa), engine);
  diagram.addRelationship(
    new ClassAssociation("r1", D, paciente, pedido, { name: "solicita", sourceMultiplicity: "1", targetMultiplicity: "*" }, Navigability.SOURCE_TO_TARGET),
    engine,
  );
  diagram.addRelationship(
    new Composition("r2", D, pedido, item, { sourceMultiplicity: "1", targetMultiplicity: "1..*" }),
    engine,
  );
  diagram.addRelationship(new Aggregation("r3", D, convenio, paciente, { targetMultiplicity: "0..*" }), engine);
  diagram.addRelationship(
    new ClassAssociation("r4", D, funcionario, funcionario, { name: "chefia", sourceMultiplicity: "0..1", targetMultiplicity: "*" }),
    engine,
  );
  return diagram;
}

describe("ClassDiagramAccessibleTextRenderer", () => {
  const result = new ClassDiagramAccessibleTextRenderer().render(laboratorio());

  it("descreve classes, atributos e métodos por extenso e com a notação", () => {
    expect(result.type).toBe("CLASS");
    expect(result.classes[0]).toEqual({
      name: "Pessoa",
      summary: 'Classe "Pessoa", abstrata (não pode ser instanciada).',
      attributes: ["nome: atributo privado do tipo String. Notação UML: - nome : String"],
      operations: [],
    });
    expect(result.classes[1]!.operations).toEqual([
      "calcularIdade: método público, sem parâmetros, retorna int. Notação UML: + calcularIdade() : int",
      "agendar: método público, recebe data: Date, não retorna valor. Notação UML: + agendar(data: Date) : void",
    ]);
  });

  it("gera uma frase por relacionamento, com multiplicidade e navegabilidade por extenso", () => {
    expect(result.relationships).toEqual([
      'Generalização: "Paciente" é um tipo de "Pessoa". "Paciente" é subclasse de "Pessoa" e herda seus atributos e métodos.',
      'Associação "solicita" entre "Paciente" e "PedidoExame". Cada objeto "Paciente" se relaciona com zero ou mais (multiplicidade *) objeto(s) "PedidoExame". Cada objeto "PedidoExame" se relaciona com exatamente um (multiplicidade 1) objeto(s) "Paciente". Navegabilidade: "Paciente" conhece "PedidoExame", mas "PedidoExame" não conhece "Paciente".',
      'Composição: "PedidoExame" (todo) é composto por "ItemPedido" (parte). A parte não existe sem o todo: se o todo for destruído, a parte também é. Cada objeto "PedidoExame" tem um ou mais (multiplicidade 1..*) objeto(s) "ItemPedido". Cada objeto "ItemPedido" se relaciona com exatamente um (multiplicidade 1) objeto(s) "PedidoExame".',
      'Agregação: "Convenio" (todo) é formado por "Paciente" (parte). A parte pode existir sem o todo. Cada objeto "Convenio" tem zero ou mais (multiplicidade 0..*) objeto(s) "Paciente".',
      'Associação "chefia" reflexiva: a classe "Funcionario" se relaciona com ela mesma. Cada objeto "Funcionario" se relaciona com zero ou mais (multiplicidade *) objeto(s) "Funcionario". Cada objeto "Funcionario" se relaciona com zero ou um (multiplicidade 0..1) objeto(s) "Funcionario".',
    ]);
  });

  it("monta o texto corrido com contagens e mensagens de vazio", () => {
    expect(result.plainText).toContain('Diagrama de Classes: "Laboratório"');
    expect(result.plainText).toContain("Classes (6):");
    expect(result.plainText).toContain("   Nenhum atributo.");
    expect(result.plainText).toContain("Relacionamentos (5):");
    expect(result.plainText.endsWith("Fim da descrição do diagrama.")).toBe(true);

    const empty = new ClassDiagramAccessibleTextRenderer().render(new ClassDiagram(D, "Vazio"));
    expect(empty.plainText).toContain("Nenhuma classe cadastrada.");
    expect(empty.plainText).toContain("Nenhum relacionamento cadastrado.");
  });
});

describe("ClassDiagramJsonRenderer", () => {
  it("inclui o tipo, a notação dos membros e só os campos de cada relacionamento", () => {
    const json = new ClassDiagramJsonRenderer().render(laboratorio());

    expect(json.type).toBe("CLASS");
    expect(json.classes[0]!.attributes[0]!.notation).toBe("- nome : String");
    expect(json.relationships[0]).toEqual({ id: "g1", kind: "GENERALIZATION", sourceId: "paciente", targetId: "pessoa" });
    expect(json.relationships[1]).toEqual({
      id: "r1",
      kind: "ASSOCIATION",
      sourceId: "paciente",
      targetId: "pedido",
      name: "solicita",
      sourceMultiplicity: "1",
      targetMultiplicity: "*",
      navigability: "SOURCE_TO_TARGET",
    });
  });
});

describe("ClassDiagramSvgRenderer", () => {
  const svg = new ClassDiagramSvgRenderer().render(laboratorio());

  it("desenha as classes com compartimentos e a notação dos membros", () => {
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg.match(/<rect /g)).toHaveLength(6);
    expect(svg).toContain(">{abstract}<");
    expect(svg).toContain("- nome : String");
    expect(svg).toContain("+ agendar(data: Date) : void");
  });

  it("usa o marcador UML de cada relacionamento", () => {
    expect(svg).toContain('marker-end="url(#gen-triangle)"');
    expect(svg).toContain('marker-start="url(#diamond-filled)"');
    expect(svg).toContain('marker-start="url(#diamond-hollow)"');
    expect(svg).toContain('marker-end="url(#nav-arrow)"');
    // associação reflexiva vira um laço (path), com nome e multiplicidades
    expect(svg).toMatch(/<path d="M[\d.]+,[\d.]+ H/);
    expect(svg).toContain(">chefia<");
    expect(svg).toContain(">1..*<");
  });

  it("coloca a superclasse acima da subclasse", () => {
    const yOf = (name: string) => Number(new RegExp(`y="([\\d.]+)"[^>]*>${name}<`).exec(svg)![1]);
    expect(yOf("Pessoa")).toBeLessThan(yOf("Paciente"));
  });

  it("escapa caracteres especiais e trata o diagrama vazio", () => {
    const diagram = new ClassDiagram(D, "A & B");
    const box = new UmlClass("c", "Lista", D);
    box.addAttribute(new ClassAttribute("a", "c", Visibility.PRIVATE, "itens", "List<Item>"));
    diagram.addClass(box);
    expect(new ClassDiagramSvgRenderer().render(diagram)).toContain("List&lt;Item&gt;");
    expect(new ClassDiagramSvgRenderer().render(new ClassDiagram(D, "Vazio"))).toContain("diagrama vazio");
  });
});
