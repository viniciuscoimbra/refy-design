// Seção "Compatibilidade" da home: o farol por modelo (data/ai-tests-levels.json), sem placar nem método,
// como a página Compatibilidade das Docs. Mesmo layout das seções vizinhas: título e link de um lado, a
// lista do outro.
import type { ComponentType, ReactNode } from "react";
import { Badge, Section } from "../../index";
import { useText } from "./i18n";
import { farolModels, levelNames, levelTones, modelLevels, modelNames } from "./aiTestLevels";
import styles from "./RefySitePage.module.css";

const copy = {
  title: { pt: "Compatibilidade do Refy com IA.", en: "Refy compatibility with AI.", es: "Compatibilidad de Refy con IA." },
  link: { pt: "Ver compatibilidade", en: "See compatibility", es: "Ver compatibilidad" },
};

type Link = ComponentType<{ href: string; onLink: (href: string) => void; children: ReactNode }>;

export function HomeCompatibility({ onLink, link: SiteLink }: { onLink: (href: string) => void; link: Link }) {
  const t = useText();
  const { levels } = modelLevels();
  return (
    <Section layout="split" aria-labelledby="landing-compat" aside={
      <ul className={styles.levelList}>
        {farolModels.map((model) => (
          <li key={model}><span>{modelNames[model]}</span><Badge tone={levelTones[levels[model].level]} dot>{t({ pt: levelNames.pt[levels[model].level], en: levelNames.en[levels[model].level], es: levelNames.es[levels[model].level] })}</Badge></li>
        ))}
      </ul>
    }>
      <div className={styles.landingText}>
        <h2 id="landing-compat">{t(copy.title)}</h2>
        <SiteLink href="/docs/compatibilidade" onLink={onLink}>{t(copy.link)}</SiteLink>
      </div>
    </Section>
  );
}
