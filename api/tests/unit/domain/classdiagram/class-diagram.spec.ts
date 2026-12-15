import { describe, expect, it } from "vitest";
import { ClassDiagram } from "../../../../src/domain/classdiagram/class-diagram.js";
import { ClassAttribute, ClassOperation, Visibility } from "../../../../src/domain/classdiagram/class-member.js";
import { Aggregation } from "../../../../src/domain/classdiagram/relationship/aggregation.js";
import { ClassAssociation } from "../../../../src/domain/classdiagram/relationship/class-association.js";
import { ClassGeneralization } from "../../../../src/domain/classdiagram/relationship/class-generalization.js";
import { ClassRelationshipRuleEngine } from "../../../../src/domain/classdiagram/relationship/class-relationship-rule-engine.js";
import { Composition } from "../../../../src/domain/classdiagram/relationship/composition.js";
import { UmlClass } from "../../../../src/domain/classdiagram/uml-class.js";
import { InvalidRelationshipError, UmlRuleViolationError } from "../../../../src/domain/errors/domain-errors.js";

const D = "d1";
const engine = new ClassRelationshipRuleEngine();

function diagramWith(...names: string[]): { diagram: ClassDiagram; c: Record<string, UmlClass> } {
  const diagram = new ClassDiagram(D, "Teste");
  const c: Record<string, UmlClass> = {};
  for (const name of names) {
    c[name] = new UmlClass(name.toLowerCase(), name, D);
    diagram.addClass(c[name]);
  }
  return { diagram, c };
}

function codesOf(action: () => void): string[] {
  try {
    action();
  } catch (err) {
    if (err instanceof InvalidRelationshipError || err instanceof UmlRuleViolationError) {
      return err.errors.map((e) => e.code);
    }
    throw err;
  }
  return [];
}

describe("UmlClass e membros", () => {
  it("monta a notação UML de atributos e métodos", () => {
    const attribute = new ClassAttribute("a1", "c1", Visibility.PRIVATE, "placa", "String");
    const operation = new ClassOperation("o1", "c1", Visibility.PUBLIC, "acelerar", "km: int", "void");
    const constructor = new ClassOperation("o2", "c1", Visibility.PUBLIC, "Carro", "", "");

    expect(attribute.notation).toBe("- placa : String");
    expect(operation.notation).toBe("+ acelerar(km: int) : void");
    expect(constructor.notation).toBe("+ Carro()");
    expect(new ClassAttribute("a2", "c1", Visibility.PROTECTED, "x", "int").notation).toBe("# x : int");
    expect(new ClassAttribute("a3", "c1", Visibility.PACKAGE, "y", "int").notation).toBe("~ y : int");
  });

  it.each([
    ["classe", () => new UmlClass("c", "Pedido Exame", D)],
    ["atributo", () => new ClassAttribute("a", "c", Visibility.PRIVATE, "data nascimento", "Date")],
    ["método", () => new ClassOperation("o", "c", Visibility.PUBLIC, "2calcular", "", "void")],
  ])("rejeita nome de %s que não é identificador", (_what, create) => {
    expect(codesOf(create)).toEqual(["INVALID_IDENTIFIER"]);
  });

  it("aceita nomes acentuados", () => {
    expect(() => new UmlClass("c", "Médico", D)).not.toThrow();
  });

  it("não aceita dois atributos com o mesmo nome, mas aceita sobrecarga de métodos", () => {
    const umlClass = new UmlClass("c", "Carro", D);
    umlClass.addAttribute(new ClassAttribute("a1", "c", Visibility.PRIVATE, "placa", "String"));
    expect(codesOf(() => umlClass.addAttribute(new ClassAttribute("a2", "c", Visibility.PUBLIC, "placa", "int")))).toEqual([
      "DUPLICATE_ATTRIBUTE",
    ]);

    umlClass.addOperation(new ClassOperation("o1", "c", Visibility.PUBLIC, "acelerar", "", "void"));
    umlClass.addOperation(new ClassOperation("o2", "c", Visibility.PUBLIC, "acelerar", "km: int", "void"));
    expect(umlClass.operations).toHaveLength(2);
  });

  it("não aceita duas classes com o mesmo nome, sem diferenciar maiúsculas", () => {
    const { diagram } = diagramWith("Paciente");
    expect(codesOf(() => diagram.addClass(new UmlClass("x", "paciente", D)))).toEqual(["DUPLICATE_CLASS_NAME"]);
  });
});

describe("ClassRelationshipRuleEngine", () => {
  it("aceita associação reflexiva, mas não outros relacionamentos de uma classe com ela mesma", () => {
    const { diagram, c } = diagramWith("Funcionario");
    const f = c["Funcionario"]!;

    diagram.addRelationship(new ClassAssociation("r1", D, f, f, { name: "chefia" }), engine);
    expect(diagram.relationships).toHaveLength(1);

    expect(codesOf(() => diagram.addRelationship(new Aggregation("r2", D, f, f), engine))).toEqual(["SELF_RELATIONSHIP"]);
    expect(codesOf(() => diagram.addRelationship(new ClassGeneralization("r3", D, f, f), engine))).toContain(
      "SELF_RELATIONSHIP",
    );
  });

  it("valida o formato das multiplicidades", () => {
    const { diagram, c } = diagramWith("Estante", "Livro");
    const relationship = new ClassAssociation("r1", D, c["Estante"]!, c["Livro"]!, {
      sourceMultiplicity: "um",
      targetMultiplicity: "*",
    });
    expect(codesOf(() => diagram.addRelationship(relationship, engine))).toEqual(["INVALID_MULTIPLICITY"]);
  });

  it("exige multiplicidade 1 ou 0..1 no lado do todo da composição", () => {
    const { diagram, c } = diagramWith("Pedido", "ItemPedido");
    const [pedido, item] = [c["Pedido"]!, c["ItemPedido"]!];

    expect(
      codesOf(() =>
        diagram.addRelationship(new Composition("r1", D, pedido, item, { sourceMultiplicity: "1..*" }), engine),
      ),
    ).toEqual(["COMPOSITE_MULTIPLICITY"]);

    diagram.addRelationship(
      new Composition("r2", D, pedido, item, { sourceMultiplicity: "1", targetMultiplicity: "1..*" }),
      engine,
    );
    expect(diagram.relationships).toHaveLength(1);
  });

  it("aceita agregação com parte em vários todos", () => {
    const { diagram, c } = diagramWith("Time", "Atleta");
    diagram.addRelationship(
      new Aggregation("r1", D, c["Time"]!, c["Atleta"]!, { sourceMultiplicity: "*", targetMultiplicity: "1..*" }),
      engine,
    );
    expect(diagram.relationships).toHaveLength(1);
  });

  it("impede ciclos de herança, inclusive indiretos", () => {
    const { diagram, c } = diagramWith("Animal", "Mamifero", "Cachorro");
    diagram.addRelationship(new ClassGeneralization("g1", D, c["Mamifero"]!, c["Animal"]!), engine);
    diagram.addRelationship(new ClassGeneralization("g2", D, c["Cachorro"]!, c["Mamifero"]!), engine);

    expect(diagram.isSubclassOf("cachorro", "animal")).toBe(true);
    expect(
      codesOf(() => diagram.addRelationship(new ClassGeneralization("g3", D, c["Animal"]!, c["Cachorro"]!), engine)),
    ).toEqual(["GENERALIZATION_CYCLE"]);
  });

  it("rejeita duplicatas, mas aceita associações com nomes diferentes entre as mesmas classes", () => {
    const { diagram, c } = diagramWith("Pessoa", "Cidade");
    const [pessoa, cidade] = [c["Pessoa"]!, c["Cidade"]!];

    diagram.addRelationship(new ClassAssociation("r1", D, pessoa, cidade, { name: "mora em" }), engine);
    diagram.addRelationship(new ClassAssociation("r2", D, pessoa, cidade, { name: "nasceu em" }), engine);
    expect(
      codesOf(() => diagram.addRelationship(new ClassAssociation("r3", D, pessoa, cidade, { name: "Mora em" }), engine)),
    ).toEqual(["DUPLICATE_RELATIONSHIP"]);
  });

  it("rejeita classes que não estão no diagrama ou são de outro diagrama", () => {
    const { diagram, c } = diagramWith("A");
    const outsider = new UmlClass("fora", "Fora", D);
    expect(codesOf(() => diagram.addRelationship(new ClassAssociation("r1", D, c["A"]!, outsider), engine))).toEqual([
      "ELEMENT_NOT_FOUND",
    ]);

    const otherDiagram = new UmlClass("outra", "Outra", "d2");
    diagram.addClass(otherDiagram);
    expect(codesOf(() => diagram.addRelationship(new ClassAssociation("r2", D, c["A"]!, otherDiagram), engine))).toEqual([
      "CROSS_DIAGRAM",
    ]);
  });
});
