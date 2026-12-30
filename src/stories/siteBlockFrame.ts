// Prévia de template no site: os outros modos do iframe entram junto com o BlockFrame, como sempre
// entraram. Baixados à parte (como no Storybook), dividiam o código comum com a home em mais pedaços,
// e a primeira carga da home passava do orçamento (tests/site-home-budget.spec.ts).
import { mountBlockFrame } from "./BlockFrame";
import * as modes from "./BlockFrameModes";

mountBlockFrame(() => Promise.resolve(modes));
