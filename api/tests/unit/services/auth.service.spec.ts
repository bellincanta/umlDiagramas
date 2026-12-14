import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { describe, expect, it } from "vitest";
import { EmailAlreadyInUseError, InvalidCredentialsError, UnauthorizedError } from "../../../src/domain/errors/domain-errors.js";
import type { UserRecord } from "../../../src/models/repositories/user.repository.js";
import { AuthService, type UserStore } from "../../../src/services/auth.service.js";

const config = { jwtSecret: "segredo", expiresIn: "1h" as const };

const user: UserRecord = {
  id: "u1",
  name: "Ana",
  email: "ana@exemplo.com",
  passwordHash: bcrypt.hashSync("123456", 4),
};

const created: UserRecord[] = [];

const repository: UserStore = {
  findByEmail: async (email) => [user, ...created].find((u) => u.email === email) ?? null,
  findById: async (id) => [user, ...created].find((u) => u.id === id) ?? null,
  create: async (name, email, passwordHash) => {
    const record = { id: `novo-${created.length}`, name, email, passwordHash };
    created.push(record);
    return record;
  },
};

const service = new AuthService(repository, config);

describe("AuthService", () => {
  it("gera um token que verifyToken aceita", async () => {
    const result = await service.login("ana@exemplo.com", "123456");

    expect(result.user).toEqual({ id: "u1", name: "Ana", email: "ana@exemplo.com" });
    await expect(service.verifyToken(result.accessToken)).resolves.toEqual(result.user);
  });

  it("recusa senha errada", async () => {
    await expect(service.login("ana@exemplo.com", "errada")).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it("recusa e-mail inexistente com o mesmo erro", async () => {
    await expect(service.login("ninguem@exemplo.com", "123456")).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it("recusa token assinado com outro segredo", async () => {
    const token = jwt.sign({ sub: "u1" }, "outro-segredo");
    await expect(service.verifyToken(token)).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("recusa token expirado", async () => {
    const token = jwt.sign({ sub: "u1" }, config.jwtSecret, { expiresIn: -1 });
    await expect(service.verifyToken(token)).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("recusa token de usuário que não existe mais", async () => {
    const token = jwt.sign({ sub: "removido" }, config.jwtSecret);
    await expect(service.verifyToken(token)).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("cadastra um usuário novo, guarda só o hash da senha e já devolve um token válido", async () => {
    const result = await service.register("Bruno", "bruno@exemplo.com", "senha-segura");

    expect(result.user).toEqual({ id: expect.any(String), name: "Bruno", email: "bruno@exemplo.com" });
    expect(created[0]?.passwordHash).not.toBe("senha-segura");
    await expect(service.login("bruno@exemplo.com", "senha-segura")).resolves.toMatchObject({ user: result.user });
    await expect(service.verifyToken(result.accessToken)).resolves.toEqual(result.user);
  });

  it("recusa cadastro com e-mail já usado", async () => {
    await expect(service.register("Outra Ana", "ana@exemplo.com", "qualquer-senha")).rejects.toBeInstanceOf(
      EmailAlreadyInUseError,
    );
  });
});
