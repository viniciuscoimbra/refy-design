import { currentLocale } from "./i18n";

/** Largura em que a lista passa a uma coluna e a prévia passa à de celular. */
export const phoneQuery = "(max-width: 760px)";

/**
 * Prévia parada de um template (scripts/site-previews.mjs), no idioma da página: a de computador
 * (960 × 600) e, no celular, a tela a 390 px. A prévia viva, num iframe, fica só na página do
 * template: uma por cartão subia o registro inteiro e deixava o cartão em branco por segundos.
 */
export function TemplatePicture({ id, className, imageClassName }: { id: string; className?: string; imageClassName?: string }) {
  const locale = currentLocale();
  const suffix = locale === "pt" ? "" : `.${locale}`;
  return (
    <div className={className} aria-hidden="true">
      <picture>
        <source media={phoneQuery} srcSet={`/previews/templates/${id}-390${suffix}.webp`} width={600} height={923} />
        <img className={imageClassName} src={`/previews/templates/${id}${suffix}.webp`} alt="" width={960} height={600} loading="lazy" decoding="async" />
      </picture>
    </div>
  );
}

const dateTag = { pt: "pt-BR", en: "en-US", es: "es" } as const;
/** Dia e mês por extenso no idioma da página ("27 de dezembro", "December 27"). */
export const longDay = (date: string) =>
  new Intl.DateTimeFormat(dateTag[currentLocale()], { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
