import { beforeEach, describe, expect, it } from "vitest";
import { authenticatedAgent, resetDatabase } from "../helpers/test-app.js";

let ana: Awaited<ReturnType<typeof authenticatedAgent>>;
let bruno: Awaited<ReturnType<typeof authenticatedAgent>>;

beforeEach(async () => {
  await resetDatabase();
  ana = await authenticatedAgent({ name: "Ana", email: "ana@exemplo.com", password: "senha-da-ana" });
  bruno = await authenticatedAgent({ name: "Bruno", email: "bruno@exemplo.com", password: "senha-do-bruno" });
});

describe("Diagramas — cada usuário só acessa os próprios", () => {
  it("lista apenas os diagramas do usuário logado", async () => {
    await ana.post("/api/v1/diagrams").send({ title: "Diagrama da Ana" }).expect(201);
    await bruno.post("/api/v1/diagrams").send({ title: "Diagrama do Bruno" }).expect(201);

    const lista = await bruno.get("/api/v1/diagrams").expect(200);
    expect(lista.body.map((d: { title: string }) => d.title)).toEqual(["Diagrama do Bruno"]);
    expect(lista.body[0].ownerId).toBeUndefined();
  });

  it("responde 404 para qualquer rota de um diagrama de outro usuário", async () => {
    const diagrama = await ana.post("/api/v1/diagrams").send({ title: "Diagrama da Ana" }).expect(201);
    const id = diagrama.body.id as string;

    await bruno.get(`/api/v1/diagrams/${id}`).expect(404);
    await bruno.get(`/api/v1/diagrams/${id}/render/svg`).expect(404);
    await bruno.post(`/api/v1/diagrams/${id}/actors`).send({ name: "Intruso" }).expect(404);
    await bruno.delete(`/api/v1/diagrams/${id}`).expect(404);

    const detalhe = await ana.get(`/api/v1/diagrams/${id}`).expect(200);
    expect(detalhe.body.actors).toHaveLength(0);
  });
});
