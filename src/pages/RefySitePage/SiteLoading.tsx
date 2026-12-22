// Carregamento do site: Skeleton no formato do que vai aparecer, em vez de "Carregando…" em texto
// ou tela vazia. A frase continua para leitor de tela (role="status"), escondida da vista.
import type { ReactNode } from "react";
import { Skeleton } from "../../index";
import styles from "./RefySitePage.module.css";
import { useSiteLocale } from "./i18n";

const label = { pt: "Carregando…", en: "Loading…", es: "Cargando…" };

function Busy({ children, page = true, padded = page }: { children: ReactNode; page?: boolean; padded?: boolean }) {
  const { locale } = useSiteLocale();
  return (
    <div id={page ? "site-content" : undefined} className={padded ? styles.loadingPage : styles.loadingBlock} role="status" aria-busy="true">
      <span className={styles.srOnly}>{label[locale]}</span>
      {children}
    </div>
  );
}

const lines = (count: number) => Array.from({ length: count }, (_, index) => <Skeleton key={index} width={index === count - 1 ? "62%" : "100%"} />);

/** Página de texto: Docs, blog, guias. */
export function TextPageLoading({ page = true }: { page?: boolean }) {
  return (
    <Busy page={page}>
      <Skeleton width="44%" height={36} />
      <div className={styles.loadingLines}>{lines(3)}</div>
      <Skeleton height={180} />
      <div className={styles.loadingLines}>{lines(4)}</div>
    </Busy>
  );
}

/** Grade de cartões: catálogo de componentes, coleções, templates, gráficos. */
export function GridLoading({ cards = 6, height = 160, page = true }: { cards?: number; height?: number; page?: boolean }) {
  return (
    <Busy page={page} padded>
      <Skeleton width="36%" height={36} />
      <div className={styles.loadingLines}>{lines(2)}</div>
      <div className={styles.loadingGrid}>{Array.from({ length: cards }, (_, index) => <Skeleton key={index} height={height} />)}</div>
    </Busy>
  );
}

/** Playground e editor de tema: área do componente e painel ao lado. */
export function WorkspaceLoading({ page = true }: { page?: boolean }) {
  return (
    <Busy page={page}>
      <div className={styles.loadingWorkspace}>
        <Skeleton height={520} />
        <div className={styles.loadingLines}>
          <Skeleton width="60%" height={20} />
          {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} height={36} />)}
        </div>
      </div>
    </Busy>
  );
}
