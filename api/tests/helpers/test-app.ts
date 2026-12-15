import bcrypt from "bcryptjs";
import type { Express } from "express";
import request from "supertest";
import { createApp } from "../../src/app.js";
import { prisma } from "../../src/models/prisma/client.js";

export const app: Express = createApp();

export const TEST_USER = { name: "Usuário de Teste", email: "teste@blinduml.dev", password: "senha-de-teste" };

export async function resetDatabase(): Promise<void> {
  await prisma.classRelationship.deleteMany();
  await prisma.classAttribute.deleteMany();
  await prisma.classOperation.deleteMany();
  await prisma.umlClass.deleteMany();
  await prisma.relationship.deleteMany();
  await prisma.useCase.deleteMany();
  await prisma.actor.deleteMany();
  await prisma.diagram.deleteMany();
  await prisma.user.deleteMany();
}

/** Cria o usuário, faz login e devolve um agente que já envia o token. */
export async function authenticatedAgent(testUser = TEST_USER): Promise<ReturnType<typeof request.agent>> {
  const passwordHash = await bcrypt.hash(testUser.password, 4);
  await prisma.user.create({ data: { name: testUser.name, email: testUser.email, passwordHash } });
  const login = await request(app)
    .post("/api/v1/auth/login")
    .send({ email: testUser.email, password: testUser.password })
    .expect(200);
  return request.agent(app).set("Authorization", `Bearer ${login.body.accessToken}`);
}
