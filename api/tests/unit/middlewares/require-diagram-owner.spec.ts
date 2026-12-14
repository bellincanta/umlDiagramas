import type { Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { DiagramNotFoundError } from "../../../src/domain/errors/domain-errors.js";
import { requireDiagramOwner } from "../../../src/middlewares/require-diagram-owner.js";

const owned = new Set(["d-da-ana"]);
const middleware = requireDiagramOwner({
  isOwnedBy: async (diagramId, ownerId) => ownerId === "ana" && owned.has(diagramId),
});

function call(diagramId: string, userId: string) {
  const req = { params: { diagramId } } as Request<{ diagramId: string }>;
  const res = { locals: { user: { id: userId, name: "", email: "" } } } as unknown as Response;
  const next = vi.fn();
  return { promise: middleware(req, res, next), next };
}

describe("requireDiagramOwner", () => {
  it("deixa passar o dono do diagrama", async () => {
    const { promise, next } = call("d-da-ana", "ana");
    await promise;
    expect(next).toHaveBeenCalledOnce();
  });

  it("trata diagrama de outro usuário como inexistente", async () => {
    const { promise, next } = call("d-da-ana", "bruno");
    await expect(promise).rejects.toBeInstanceOf(DiagramNotFoundError);
    expect(next).not.toHaveBeenCalled();
  });
});
