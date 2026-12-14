import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app, authenticatedAgent, resetDatabase, TEST_USER } from "../helpers/test-app.js";

beforeEach(async () => {
  await resetDatabase();
});

describe("Auth API", () => {
  it("faz login com credenciais válidas e devolve token e dados do usuário", async () => {
    await authenticatedAgent();

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: TEST_USER.email.toUpperCase(), password: TEST_USER.password })
      .expect(200);

    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.user).toEqual({ id: expect.any(String), name: TEST_USER.name, email: TEST_USER.email });
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  it("recusa senha incorreta com 401", async () => {
    await authenticatedAgent();

    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: TEST_USER.email, password: "errada" })
      .expect(401);

    expect(response.body.errors[0].code).toBe("INVALID_CREDENTIALS");
  });

  it("bloqueia rotas de diagramas sem token", async () => {
    const response = await request(app).get("/api/v1/diagrams").expect(401);
    expect(response.body.errors[0].code).toBe("UNAUTHORIZED");
  });

  it("bloqueia rotas de diagramas com token inválido", async () => {
    await request(app).get("/api/v1/diagrams").set("Authorization", "Bearer token-falso").expect(401);
  });

  it("devolve o usuário autenticado em /auth/me", async () => {
    const api = await authenticatedAgent();
    const response = await api.get("/api/v1/auth/me").expect(200);
    expect(response.body.email).toBe(TEST_USER.email);
  });

  it("cadastra um usuário e devolve um token que já acessa os diagramas", async () => {
    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "Bruno", email: "Bruno@Exemplo.com", password: "senha-segura" })
      .expect(201);

    expect(response.body.user).toEqual({ id: expect.any(String), name: "Bruno", email: "bruno@exemplo.com" });
    await request(app)
      .get("/api/v1/diagrams")
      .set("Authorization", `Bearer ${response.body.accessToken}`)
      .expect(200);
  });

  it("recusa cadastro com e-mail já usado com 409", async () => {
    await authenticatedAgent();

    const response = await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "Outro", email: TEST_USER.email, password: "senha-segura" })
      .expect(409);

    expect(response.body.errors[0].code).toBe("EMAIL_ALREADY_IN_USE");
  });

  it("recusa senha curta com 400", async () => {
    await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "Bruno", email: "bruno@exemplo.com", password: "123" })
      .expect(400);
  });
});
