import type { ClassDiagram } from "../../domain/classdiagram/class-diagram.js";
import type { Aggregation } from "../../domain/classdiagram/relationship/aggregation.js";
import { type ClassAssociation, Navigability } from "../../domain/classdiagram/relationship/class-association.js";
import type { ClassGeneralization } from "../../domain/classdiagram/relationship/class-generalization.js";
import type { ClassRelationshipVisitor } from "../../domain/classdiagram/relationship/class-relationship-visitor.js";
import type { Composition } from "../../domain/classdiagram/relationship/composition.js";
import type { RelationshipWithEnds } from "../../domain/classdiagram/relationship/relationship-with-ends.js";
import type { UmlClass } from "../../domain/classdiagram/uml-class.js";

// ── Constantes de layout ──────────────────────────────────────────────────────

/** Largura média estimada de um caractere em 13px sans-serif. */
const CHAR_W = 7.5;
const LINE_H = 18;
const PAD_X = 10;
const MIN_BOX_W = 140;
/** Altura do compartimento do nome (mais uma linha para `{abstract}`). */
const NAME_H = 30;
const ABSTRACT_EXTRA_H = 14;
/** Altura de um compartimento sem itens. */
const EMPTY_COMPARTMENT_H = 12;
const COMPARTMENT_PAD = 5;
/** Espaço entre classes da mesma linha e entre linhas (níveis de herança). */
const H_GAP = 110;
const V_GAP = 110;
const MARGIN = 40;
/** Máximo de classes por linha; um nível de herança maior quebra em várias linhas. */
const MAX_PER_ROW = 4;
/** Largura do laço da associação reflexiva. */
const LOOP_W = 36;

// ── Tipos internos ────────────────────────────────────────────────────────────

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Point {
  x: number;
  y: number;
}

// ── Renderizador ──────────────────────────────────────────────────────────────

/**
 * Gera um SVG na notação UML de Diagrama de Classes:
 * - Classe: retângulo com três compartimentos (nome, atributos, métodos);
 *   classe abstrata com nome em itálico e `{abstract}`.
 * - Associação: linha com nome, multiplicidades e setas de navegabilidade;
 *   reflexiva desenhada como um laço.
 * - Agregação / Composição: losango vazado / preenchido no lado do todo.
 * - Generalização: triângulo vazado apontando para a superclasse.
 * Superclasses ficam em linhas acima das subclasses.
 */
export class ClassDiagramSvgRenderer {
  render(diagram: ClassDiagram): string {
    const classes = diagram.classes;
    if (classes.length === 0) {
      return buildEmptySvg(diagram.title);
    }

    const boxes = layout(diagram);
    const getBox = (id: string): Box => {
      const box = boxes.get(id);
      if (!box) throw new Error(`Caixa de layout não encontrada: ${id}`);
      return box;
    };

    const loopsPerClass = new Map<string, number>();
    const edgeVisitor: ClassRelationshipVisitor<string> = {
      visitAssociation(r: ClassAssociation): string {
        const start = r.navigability === Navigability.TARGET_TO_SOURCE || r.navigability === Navigability.BIDIRECTIONAL;
        const end = r.navigability === Navigability.SOURCE_TO_TARGET || r.navigability === Navigability.BIDIRECTIONAL;
        const markers: { start?: MarkerId; end?: MarkerId } = {
          start: start ? "nav-arrow" : undefined,
          end: end ? "nav-arrow" : undefined,
        };

        if (r.isReflexive) {
          const index = loopsPerClass.get(r.source.id) ?? 0;
          loopsPerClass.set(r.source.id, index + 1);
          return drawLoop(getBox(r.source.id), index, r, markers);
        }
        return drawEdge(getBox(r.source.id), getBox(r.target.id), { ...markers, ends: r });
      },

      visitAggregation(r: Aggregation): string {
        return drawEdge(getBox(r.source.id), getBox(r.target.id), { start: "diamond-hollow", ends: r });
      },

      visitComposition(r: Composition): string {
        return drawEdge(getBox(r.source.id), getBox(r.target.id), { start: "diamond-filled", ends: r });
      },

      visitGeneralization(r: ClassGeneralization): string {
        return drawEdge(getBox(r.source.id), getBox(r.target.id), { end: "gen-triangle" });
      },
    };

    const edges = diagram.relationships.map((r) => r.accept(edgeVisitor));

    const allBoxes = [...boxes.values()];
    const width = Math.max(...allBoxes.map((b) => b.x + b.w)) + LOOP_W + MARGIN + 60;
    const height = Math.max(...allBoxes.map((b) => b.y + b.h)) + MARGIN;

    const parts: string[] = [];
    parts.push(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="sans-serif" font-size="13">`,
    );
    parts.push(MARKER_DEFS);
    parts.push(
      `<text x="${MARGIN}" y="24" font-weight="bold" font-size="14" fill="#333">${xml(diagram.title)}</text>`,
    );
    // Arestas antes das caixas: as caixas (fundo branco) cobrem as pontas.
    parts.push(...edges);
    for (const umlClass of classes) {
      parts.push(classSvg(umlClass, getBox(umlClass.id)));
    }
    parts.push("</svg>");
    return parts.join("\n");
  }
}

// ── Layout ────────────────────────────────────────────────────────────────────

function classLines(umlClass: UmlClass): { attributes: string[]; operations: string[] } {
  return {
    attributes: umlClass.attributes.map((attribute) => attribute.notation),
    operations: umlClass.operations.map((operation) => operation.notation),
  };
}

function compartmentHeight(lines: number): number {
  return lines === 0 ? EMPTY_COMPARTMENT_H : lines * LINE_H + COMPARTMENT_PAD * 2;
}

function boxSize(umlClass: UmlClass): { w: number; h: number } {
  const { attributes, operations } = classLines(umlClass);
  const longest = Math.max(umlClass.name.length + 2, ...attributes.map((l) => l.length), ...operations.map((l) => l.length));
  const nameH = NAME_H + (umlClass.isAbstract ? ABSTRACT_EXTRA_H : 0);
  return {
    w: Math.max(MIN_BOX_W, Math.ceil(longest * CHAR_W + PAD_X * 2)),
    h: nameH + compartmentHeight(attributes.length) + compartmentHeight(operations.length),
  };
}

/** Nível 0 = classes sem superclasse; subclasses ficam um nível abaixo da superclasse mais baixa. */
function inheritanceLevels(diagram: ClassDiagram): Map<string, number> {
  const levels = new Map<string, number>();
  const visiting = new Set<string>();

  const levelOf = (classId: string): number => {
    const known = levels.get(classId);
    if (known !== undefined) return known;
    if (visiting.has(classId)) return 0; // defesa contra ciclo (o domínio já os impede)
    visiting.add(classId);
    const superLevels = diagram.superclassesOf(classId).map((superclass) => levelOf(superclass.id));
    const level = superLevels.length === 0 ? 0 : Math.max(...superLevels) + 1;
    visiting.delete(classId);
    levels.set(classId, level);
    return level;
  };

  for (const umlClass of diagram.classes) levelOf(umlClass.id);
  return levels;
}

function layout(diagram: ClassDiagram): Map<string, Box> {
  const levels = inheritanceLevels(diagram);
  const rows: UmlClass[][] = [];
  for (const umlClass of diagram.classes) {
    const level = levels.get(umlClass.id) ?? 0;
    (rows[level] ??= []).push(umlClass);
  }

  const sized = rows
    .filter((row) => row !== undefined)
    .flatMap((row) => chunk(row, MAX_PER_ROW))
    .map((row) => row.map((umlClass) => ({ umlClass, ...boxSize(umlClass) })));
  const rowWidth = (row: { w: number }[]) => row.reduce((sum, b) => sum + b.w, 0) + H_GAP * (row.length - 1);
  const widest = Math.max(...sized.map(rowWidth));

  const boxes = new Map<string, Box>();
  let y = MARGIN + 20;
  for (const row of sized) {
    // Centraliza cada linha em relação à mais larga.
    let x = MARGIN + (widest - rowWidth(row)) / 2;
    for (const { umlClass, w, h } of row) {
      boxes.set(umlClass.id, { x, y, w, h });
      x += w + H_GAP;
    }
    y += Math.max(...row.map((b) => b.h)) + V_GAP;
  }
  return boxes;
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size));
  return chunks;
}

// ── Classe ────────────────────────────────────────────────────────────────────

function classSvg(umlClass: UmlClass, box: Box): string {
  const { attributes, operations } = classLines(umlClass);
  const cx = box.x + box.w / 2;
  const nameH = NAME_H + (umlClass.isAbstract ? ABSTRACT_EXTRA_H : 0);
  const attrTop = box.y + nameH;
  const opTop = attrTop + compartmentHeight(attributes.length);

  const parts = [
    "<g>",
    `<rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" fill="white" stroke="#222" stroke-width="1.4"/>`,
    `<text x="${cx}" y="${box.y + 20}" text-anchor="middle" font-weight="bold"${umlClass.isAbstract ? ` font-style="italic"` : ""} fill="#111">${xml(umlClass.name)}</text>`,
  ];
  if (umlClass.isAbstract) {
    parts.push(`<text x="${cx}" y="${box.y + 36}" text-anchor="middle" font-size="11" fill="#333">{abstract}</text>`);
  }
  parts.push(
    `<line x1="${box.x}" y1="${attrTop}" x2="${box.x + box.w}" y2="${attrTop}" stroke="#222" stroke-width="1.2"/>`,
    `<line x1="${box.x}" y1="${opTop}" x2="${box.x + box.w}" y2="${opTop}" stroke="#222" stroke-width="1.2"/>`,
  );
  attributes.forEach((line, i) => {
    parts.push(textLine(box.x + PAD_X, attrTop + COMPARTMENT_PAD + (i + 1) * LINE_H - 5, line));
  });
  operations.forEach((line, i) => {
    parts.push(textLine(box.x + PAD_X, opTop + COMPARTMENT_PAD + (i + 1) * LINE_H - 5, line));
  });
  parts.push("</g>");
  return parts.join("");
}

function textLine(x: number, y: number, text: string): string {
  return `<text x="${x}" y="${y}" fill="#111">${xml(text)}</text>`;
}

// ── Arestas ───────────────────────────────────────────────────────────────────

type MarkerId = "nav-arrow" | "diamond-hollow" | "diamond-filled" | "gen-triangle";

interface EdgeOpts {
  start?: MarkerId;
  end?: MarkerId;
  /** Nome e multiplicidades a escrever junto à linha. */
  ends?: RelationshipWithEnds;
}

function drawEdge(from: Box, to: Box, opts: EdgeOpts): string {
  const start = rectEdgePoint(from, center(to));
  const end = rectEdgePoint(to, center(from));
  const markerStart = opts.start ? ` marker-start="url(#${opts.start})"` : "";
  const markerEnd = opts.end ? ` marker-end="url(#${opts.end})"` : "";

  const parts = [
    `<line x1="${fmt(start.x)}" y1="${fmt(start.y)}" x2="${fmt(end.x)}" y2="${fmt(end.y)}" stroke="#222" stroke-width="1.4"${markerStart}${markerEnd}/>`,
  ];

  if (opts.ends) {
    const { name, sourceMultiplicity, targetMultiplicity } = opts.ends;
    const normal = unitNormal(start, end);
    if (name) {
      const mid = { x: (start.x + end.x) / 2 + normal.x * 12, y: (start.y + end.y) / 2 + normal.y * 12 };
      parts.push(label(mid, name, { italic: true }));
    }
    // Afasta a multiplicidade da ponta para não ficar sob o losango/seta.
    if (sourceMultiplicity) parts.push(label(nearEnd(start, end, normal), sourceMultiplicity));
    if (targetMultiplicity) parts.push(label(nearEnd(end, start, normal), targetMultiplicity));
  }

  return parts.join("");
}

/** Associação reflexiva: laço saindo e voltando pelo lado direito da caixa. */
function drawLoop(box: Box, index: number, r: ClassAssociation, markers: { start?: MarkerId; end?: MarkerId }): string {
  const right = box.x + box.w;
  const offset = index * 10;
  const yA = box.y + 10 + offset;
  const yB = box.y + Math.min(box.h - 6, 44) + offset;
  const xOut = right + LOOP_W + offset;
  const markerStart = markers.start ? ` marker-start="url(#${markers.start})"` : "";
  const markerEnd = markers.end ? ` marker-end="url(#${markers.end})"` : "";

  const parts = [
    `<path d="M${right},${yA} H${xOut} V${yB} H${right}" fill="none" stroke="#222" stroke-width="1.4"${markerStart}${markerEnd}/>`,
  ];
  if (r.name) parts.push(label({ x: xOut + 6, y: (yA + yB) / 2 + 4 }, r.name, { italic: true, anchor: "start" }));
  if (r.sourceMultiplicity) parts.push(label({ x: right + 14, y: yA - 4 }, r.sourceMultiplicity));
  if (r.targetMultiplicity) parts.push(label({ x: right + 14, y: yB + 14 }, r.targetMultiplicity));
  return parts.join("");
}

function label(at: Point, text: string, opts: { italic?: boolean; anchor?: "start" | "middle" } = {}): string {
  const italic = opts.italic ? ` font-style="italic"` : "";
  return `<text x="${fmt(at.x)}" y="${fmt(at.y)}" text-anchor="${opts.anchor ?? "middle"}"${italic} fill="#222">${xml(text)}</text>`;
}

function center(box: Box): Point {
  return { x: box.x + box.w / 2, y: box.y + box.h / 2 };
}

/** Ponto na borda do retângulo, na direção de `toward`. */
function rectEdgePoint(box: Box, toward: Point): Point {
  const c = center(box);
  const dx = toward.x - c.x;
  const dy = toward.y - c.y;
  if (dx === 0 && dy === 0) return c;
  const scale = Math.min(
    dx === 0 ? Infinity : box.w / 2 / Math.abs(dx),
    dy === 0 ? Infinity : box.h / 2 / Math.abs(dy),
  );
  return { x: c.x + dx * scale, y: c.y + dy * scale };
}

function unitNormal(a: Point, b: Point): Point {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy) || 1;
  return { x: -dy / length, y: dx / length };
}

/** Ponto a ~26px da ponta `at`, deslocado para o lado da linha. */
function nearEnd(at: Point, other: Point, normal: Point): Point {
  const dx = other.x - at.x;
  const dy = other.y - at.y;
  const length = Math.hypot(dx, dy) || 1;
  return { x: at.x + (dx / length) * 26 + normal.x * 12, y: at.y + (dy / length) * 26 + normal.y * 12 + 4 };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(n: number): string {
  return n.toFixed(1);
}

function xml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function buildEmptySvg(title: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 80" width="300" height="80" font-family="sans-serif"><text x="150" y="40" text-anchor="middle" fill="#888">${xml(title)} — diagrama vazio</text></svg>`;
}

// ── Marcadores ────────────────────────────────────────────────────────────────

const MARKER_DEFS = `<defs>
  <!-- Navegabilidade: ponta aberta em V -->
  <marker id="nav-arrow" markerWidth="12" markerHeight="12" refX="11" refY="6" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
    <path d="M1,1 L11,6 L1,11" fill="none" stroke="#222" stroke-width="1.4"/>
  </marker>
  <!-- Agregação: losango vazado no lado do todo -->
  <marker id="diamond-hollow" markerWidth="20" markerHeight="12" refX="1" refY="6" orient="auto" markerUnits="userSpaceOnUse">
    <path d="M1,6 L10,1 L19,6 L10,11 Z" fill="white" stroke="#222" stroke-width="1.3"/>
  </marker>
  <!-- Composição: losango preenchido no lado do todo -->
  <marker id="diamond-filled" markerWidth="20" markerHeight="12" refX="1" refY="6" orient="auto" markerUnits="userSpaceOnUse">
    <path d="M1,6 L10,1 L19,6 L10,11 Z" fill="#222" stroke="#222" stroke-width="1.3"/>
  </marker>
  <!-- Generalização: triângulo vazado apontando para a superclasse -->
  <marker id="gen-triangle" markerWidth="16" markerHeight="14" refX="15" refY="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
    <path d="M1,1 L15,7 L1,13 Z" fill="white" stroke="#222" stroke-width="1.3"/>
  </marker>
</defs>`;
