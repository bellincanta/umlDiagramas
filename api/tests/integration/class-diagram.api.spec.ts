import { beforeEach, describe, expect, it } from "vitest";
import { authenticatedAgent, resetDatabase } from "../helpers/test-app.js";

let api: Awaited<ReturnType<typeof authenticatedAgent>>;

beforeEach(async () => {
  await resetDatabase();
  api = await authenticatedAgent();
});

async function createClassDiagram(): Promise<string> {
  const response = await api.post("/api/v1/diagrams").send({ title: "Biblioteca", type: "CLASS" }).expect(201);
  expect(response.body.type).toBe("CLASS");
  return response.body.id as string;
}

describe("Diagrama de Classes API — fluxo completo", () => {
  it("cria classes, membros e relacionamentos e renderiza nos três formatos", async () => {
    const id = await createClassDiagram();

    const estante = await api.post(`/api/v1/diagrams/${id}/classes`).send({ name: "Estante" }).expect(201);
    const livro = await api.post(`/api/v1/diagrams/${id}/classes`).send({ name: "Livro" }).expect(201);

    const titulo = await api
      .post(`/api/v1/diagrams/${id}/classes/${livro.body.id}/attributes`)
      .send({ name: "titulo", type: "String" })
      .expect(201);
    expect(titulo.body.notation).toBe("- titulo : String");

    await api
      .post(`/api/v1/diagrams/${id}/classes/${livro.body.id}/operations`)
      .send({ name: "emprestar", returnType: "void" })
      .expect(201);

    await api
      .post(`/api/v1/diagrams/${id}/class-relationships`)
      .send({
        type: "AGGREGATION",
        sourceId: estante.body.id,
        targetId: livro.body.id,
        sourceMultiplicity: "1",
        targetMultiplicity: "*",
      })
      .expect(201);

    const detail = await api.get(`/api/v1/diagrams/${id}`).expect(200);
    expect(detail.body.type).toBe("CLASS");
    expect(detail.body.classes).toHaveLength(2);
    expect(detail.body.relationships).toHaveLength(1);

    const text = await api.get(`/api/v1/diagrams/${id}/render/text`).expect(200);
    expect(text.body.relationships[0]).toContain('"Estante" (todo) é formado por "Livro" (parte)');

    const svg = await api.get(`/api/v1/diagrams/${id}/render/svg`).expect(200);
    expect(svg.text).toContain("diamond-hollow");

    // Remover a classe remove em cascata o relacionamento dela.
    await api.delete(`/api/v1/diagrams/${id}/classes/${estante.body.id}`).expect(204);
    const after = await api.get(`/api/v1/diagrams/${id}`).expect(200);
    expect(after.body.relationships).toHaveLength(0);
  });

  it("aplica as regras de UML com 422", async () => {
    const id = await createClassDiagram();
    const pedido = await api.post(`/api/v1/diagrams/${id}/classes`).send({ name: "Pedido" }).expect(201);
    const item = await api.post(`/api/v1/diagrams/${id}/classes`).send({ name: "Item" }).expect(201);

    const composicao = await api
      .post(`/api/v1/diagrams/${id}/class-relationships`)
      .send({ type: "COMPOSITION", sourceId: pedido.body.id, targetId: item.body.id, sourceMultiplicity: "*" })
      .expect(422);
    expect(composicao.body.errors[0].code).toBe("COMPOSITE_MULTIPLICITY");

    const repetida = await api.post(`/api/v1/diagrams/${id}/classes`).send({ name: "pedido" }).expect(422);
    expect(repetida.body.errors[0].code).toBe("DUPLICATE_CLASS_NAME");

    const espaco = await api.post(`/api/v1/diagrams/${id}/classes`).send({ name: "Item Pedido" }).expect(422);
    expect(espaco.body.errors[0].code).toBe("INVALID_IDENTIFIER");
  });

  it("não mistura os tipos de diagrama", async () => {
    const classDiagramId = await createClassDiagram();
    const wrong = await api.post(`/api/v1/diagrams/${classDiagramId}/actors`).send({ name: "Cliente" }).expect(400);
    expect(wrong.body.errors[0].code).toBe("WRONG_DIAGRAM_TYPE");

    const useCase = await api.post("/api/v1/diagrams").send({ title: "Pedidos" }).expect(201);
    expect(useCase.body.type).toBe("USE_CASE");
    await api.post(`/api/v1/diagrams/${useCase.body.id}/classes`).send({ name: "Pedido" }).expect(400);
  });
});
