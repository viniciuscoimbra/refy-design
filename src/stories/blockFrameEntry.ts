// Entrada da prévia de template no Storybook (block-preview.html): o dicionário do idioma chega
// antes do BlockFrame, que traduz texto no nível de módulo. No site, quem faz isso é site/block-preview.tsx.
import { currentLocale, loadLocaleText } from "../pages/RefySitePage/i18n";

// Os outros modos (exemplo de componente, prévia do Playground) só baixam quando a URL pede.
loadLocaleText(currentLocale())
  .then(() => import("./BlockFrame"))
  .then(({ mountBlockFrame }) => mountBlockFrame(() => import("./BlockFrameModes")));
