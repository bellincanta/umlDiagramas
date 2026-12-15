import { describe, expect, it } from "vitest";
import { Multiplicity } from "../../../../src/domain/classdiagram/multiplicity.js";

describe("Multiplicity", () => {
  it.each([
    ["1", "exatamente um", 1],
    ["0..1", "zero ou um", 1],
    ["*", "zero ou mais", Infinity],
    ["0..*", "zero ou mais", Infinity],
    ["1..*", "um ou mais", Infinity],
    ["2..7", "de 2 a 7", 7],
    ["3", "exatamente 3", 3],
    ["5..*", "5 ou mais", Infinity],
    ["2, 4", "exatamente 2 ou exatamente 4", 4],
  ])("interpreta %s como %s", (text, description, maxUpper) => {
    const multiplicity = Multiplicity.parse(text);
    expect(multiplicity?.describe()).toBe(description);
    expect(multiplicity?.maxUpper).toBe(maxUpper);
  });

  it("normaliza espaços da lista", () => {
    expect(Multiplicity.parse("2 ,4")?.toString()).toBe("2, 4");
  });

  it.each(["", "muitos", "1..", "*..1", "7..2", "0", "0..0", "1..2..3", "-1"])("rejeita %j", (text) => {
    expect(Multiplicity.parse(text)).toBeNull();
  });
});
