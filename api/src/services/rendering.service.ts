import type { ClassDiagram } from "../domain/classdiagram/class-diagram.js";
import { DiagramType } from "../domain/diagram.js";
import { DiagramNotFoundError } from "../domain/errors/domain-errors.js";
import type { UseCaseDiagram } from "../domain/usecase/use-case-diagram.js";
import type { ClassDiagramRepository } from "../models/repositories/class-diagram.repository.js";
import type { DiagramRepository } from "../models/repositories/diagram.repository.js";
import type { AccessibleDescriptionDto } from "../views/dto/accessible-description.dto.js";
import type { ClassDiagramAccessibleDescriptionDto, ClassDiagramJsonDto } from "../views/dto/class-diagram.dto.js";
import type { DiagramJsonDto } from "../views/dto/diagram-response.dto.js";
import { AccessibleTextRenderer } from "../views/renderers/accessible-text-renderer.js";
import { ClassDiagramAccessibleTextRenderer } from "../views/renderers/class-diagram-accessible-text-renderer.js";
import { ClassDiagramJsonRenderer } from "../views/renderers/class-diagram-json-renderer.js";
import { ClassDiagramSvgRenderer } from "../views/renderers/class-diagram-svg-renderer.js";
import { JsonRenderer } from "../views/renderers/json-renderer.js";
import { UseCaseDiagramSvgRenderer } from "../views/renderers/use-case-diagram-svg-renderer.js";

type LoadedDiagram = { type: DiagramType.USE_CASE; diagram: UseCaseDiagram } | { type: DiagramType.CLASS; diagram: ClassDiagram };

/** Escolhe o renderer de acordo com o tipo do diagrama. */
export class RenderingService {
  private readonly jsonRenderer = new JsonRenderer();
  private readonly accessibleTextRenderer = new AccessibleTextRenderer();
  private readonly svgRenderer = new UseCaseDiagramSvgRenderer();
  private readonly classJsonRenderer = new ClassDiagramJsonRenderer();
  private readonly classAccessibleTextRenderer = new ClassDiagramAccessibleTextRenderer();
  private readonly classSvgRenderer = new ClassDiagramSvgRenderer();

  constructor(
    private readonly diagramRepository: DiagramRepository,
    private readonly classDiagramRepository: ClassDiagramRepository,
  ) {}

  async renderJson(diagramId: string): Promise<DiagramJsonDto | ClassDiagramJsonDto> {
    const loaded = await this.loadDiagram(diagramId);
    return loaded.type === DiagramType.CLASS
      ? this.classJsonRenderer.render(loaded.diagram)
      : this.jsonRenderer.render(loaded.diagram);
  }

  async renderAccessibleText(
    diagramId: string,
  ): Promise<AccessibleDescriptionDto | ClassDiagramAccessibleDescriptionDto> {
    const loaded = await this.loadDiagram(diagramId);
    return loaded.type === DiagramType.CLASS
      ? this.classAccessibleTextRenderer.render(loaded.diagram)
      : this.accessibleTextRenderer.render(loaded.diagram);
  }

  async renderDiagramSvg(diagramId: string): Promise<string> {
    const loaded = await this.loadDiagram(diagramId);
    return loaded.type === DiagramType.CLASS
      ? this.classSvgRenderer.render(loaded.diagram)
      : this.svgRenderer.render(loaded.diagram);
  }

  private async loadDiagram(diagramId: string): Promise<LoadedDiagram> {
    const type = await this.diagramRepository.findTypeById(diagramId);
    if (type === DiagramType.CLASS) {
      const diagram = await this.classDiagramRepository.findFullById(diagramId);
      if (diagram) return { type, diagram };
    } else if (type === DiagramType.USE_CASE) {
      const diagram = await this.diagramRepository.findFullById(diagramId);
      if (diagram) return { type, diagram };
    }
    throw new DiagramNotFoundError(diagramId);
  }
}
