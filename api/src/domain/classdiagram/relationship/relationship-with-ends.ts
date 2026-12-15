import type { ValidationError, ValidationResult } from "../../errors/domain-errors.js";
import { Multiplicity } from "../multiplicity.js";
import type { UmlClass } from "../uml-class.js";
import { ClassRelationship } from "./class-relationship.js";

export interface RelationshipEnds {
  /** Rótulo da linha, usualmente um verbo (ex.: "leciona para"). */
  name?: string;
  /** Multiplicidade junto à classe de origem. */
  sourceMultiplicity?: string;
  /** Multiplicidade junto à classe de destino. */
  targetMultiplicity?: string;
}

/**
 * Associação, agregação e composição: relacionamentos entre objetos, que têm
 * nome e multiplicidade em cada extremidade (a generalização não tem).
 */
export abstract class RelationshipWithEnds extends ClassRelationship {
  readonly name?: string;
  readonly sourceMultiplicity?: string;
  readonly targetMultiplicity?: string;

  protected constructor(id: string, diagramId: string, source: UmlClass, target: UmlClass, ends: RelationshipEnds) {
    super(id, diagramId, source, target);
    this.name = ends.name;
    this.sourceMultiplicity = ends.sourceMultiplicity;
    this.targetMultiplicity = ends.targetMultiplicity;
  }

  /** Multiplicidade já interpretada; `undefined` se não informada ou inválida. */
  get parsedSourceMultiplicity(): Multiplicity | undefined {
    return this.sourceMultiplicity ? (Multiplicity.parse(this.sourceMultiplicity) ?? undefined) : undefined;
  }

  get parsedTargetMultiplicity(): Multiplicity | undefined {
    return this.targetMultiplicity ? (Multiplicity.parse(this.targetMultiplicity) ?? undefined) : undefined;
  }

  protected validateSpecificRules(): ValidationResult {
    const errors: ValidationError[] = [];
    for (const [value, className] of [
      [this.sourceMultiplicity, this.source.name],
      [this.targetMultiplicity, this.target.name],
    ] as const) {
      if (value !== undefined && !Multiplicity.parse(value)) {
        errors.push({
          code: "INVALID_MULTIPLICITY",
          message: `Multiplicidade inválida junto à classe "${className}": "${value}". Use, por exemplo, 1, 0..1, *, 1..* ou 2..7.`,
        });
      }
    }
    return { ok: errors.length === 0, errors };
  }
}
