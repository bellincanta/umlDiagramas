/** Escala do PNG em relação ao SVG: 2x deixa a imagem nítida em slides e documentos. */
const PNG_SCALE = 2;

/** "Laboratório de Exames" -> "laboratorio-de-exames" (seguro como nome de arquivo). */
export function fileBaseName(title: string): string {
  const slug = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "diagrama";
}

/** Baixa o blob e só libera a URL depois: revogar na hora cancela o download em alguns navegadores. */
function triggerDownload(url: string, fileName: string): void {
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function downloadSvg(svg: string, title: string): void {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  triggerDownload(url, `${fileBaseName(title)}.svg`);
}

/** Desenha o SVG num canvas (com fundo branco, já que o SVG é transparente) e baixa como PNG. */
export async function downloadPng(svg: string, title: string): Promise<void> {
  const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = new Image();
    image.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Não foi possível converter o diagrama em imagem."));
      image.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(image.width * PNG_SCALE);
    canvas.height = Math.ceil(image.height * PNG_SCALE);
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Seu navegador não permite gerar a imagem PNG.");
    }
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.scale(PNG_SCALE, PNG_SCALE);
    context.drawImage(image, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) {
      throw new Error("Não foi possível gerar a imagem PNG.");
    }
    const pngUrl = URL.createObjectURL(blob);
    triggerDownload(pngUrl, `${fileBaseName(title)}.png`);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
