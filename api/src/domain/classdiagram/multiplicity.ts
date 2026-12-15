interface Range {
  lower: number;
  /** `Infinity` representa `*`. */
  upper: number;
}

const RANGE = /^(\d+|\*)(?:\.\.(\d+|\*))?$/;

/**
 * Multiplicidade UML: `1`, `0..1`, `*`, `1..*`, `2..7` ou uma lista como
 * `2, 4`. Indica quantos objetos de uma classe se relacionam com UM objeto da
 * classe do outro lado.
 */
export class Multiplicity {
  private constructor(
    private readonly text: string,
    private readonly ranges: Range[],
  ) {}

  /** Devolve `null` se o texto não for uma multiplicidade válida. */
  static parse(raw: string): Multiplicity | null {
    const parts = raw.split(",").map((part) => part.trim());
    const ranges: Range[] = [];

    for (const part of parts) {
      const match = RANGE.exec(part);
      if (!match) {
        return null;
      }
      const [, lowerText, upperText] = match as unknown as [string, string, string | undefined];
      if (upperText === undefined) {
        // "*" sozinho equivale a 0..*.
        ranges.push(lowerText === "*" ? { lower: 0, upper: Infinity } : { lower: Number(lowerText), upper: Number(lowerText) });
        continue;
      }
      if (lowerText === "*") {
        return null;
      }
      const lower = Number(lowerText);
      const upper = upperText === "*" ? Infinity : Number(upperText);
      if (lower > upper) {
        return null;
      }
      ranges.push({ lower, upper });
    }

    // Um limite superior 0 ("0" ou "0..0") não permite nenhum objeto.
    if (ranges.some((range) => range.upper === 0)) {
      return null;
    }

    return new Multiplicity(parts.join(", "), ranges);
  }

  get maxUpper(): number {
    return Math.max(...this.ranges.map((range) => range.upper));
  }

  toString(): string {
    return this.text;
  }

  /** Leitura por extenso, para a descrição acessível (ex.: "um ou mais"). */
  describe(): string {
    return this.ranges.map(describeRange).join(" ou ");
  }
}

function describeRange({ lower, upper }: Range): string {
  if (upper === Infinity) {
    if (lower === 0) return "zero ou mais";
    if (lower === 1) return "um ou mais";
    return `${lower} ou mais`;
  }
  if (lower === upper) {
    return lower === 1 ? "exatamente um" : `exatamente ${lower}`;
  }
  if (lower === 0 && upper === 1) return "zero ou um";
  return `de ${lower} a ${upper}`;
}
