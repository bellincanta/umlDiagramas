import { useEffect, useRef } from "react";

/**
 * Em uma SPA a troca de página não é anunciada pelo leitor de tela. Este hook
 * atualiza o título da aba e move o foco para o <h1> da página nova (que deve
 * receber `ref` e `tabIndex={-1}`), para que ela seja lida.
 */
export function usePageTitle(title: string) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = `${title} — blindUML`;
  }, [title]);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return headingRef;
}
