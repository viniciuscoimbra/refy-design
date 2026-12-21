// Desde quando cada propriedade existe (src/catalog/version-props.json, gerado por
// scripts/api-history.mjs). Só a ficha de cada família usa: fica fora da primeira carga da home.
import versionProps from "../../catalog/version-props.json";
import { baseline } from "./docsVersion";
import type { Since } from "./docsVersion";

const props = versionProps.props as Record<string, Since>;
export const propSince = (api: string, prop: string): Since => props[`${api}.${prop}`] ?? baseline;
