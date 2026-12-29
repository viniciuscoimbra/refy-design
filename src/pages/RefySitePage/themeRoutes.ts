// Endereço e nome dos temas da galeria, sem o texto de cada um: o roteamento da home lê só isto. O
// texto e a tela de cada tema ficam em themeEntries.ts, que só a galeria e o build carregam.
import { skins } from "../../stories/skins";

/** Temas da galeria, na ordem da página /temas. */
export const galleryIds = ["refy-site", "reserve", "pace", "nocturne", "onyx", "recess", "newsprint", "roast", "terracota", "cobalto", "vidro"] as const;
export type GalleryId = (typeof galleryIds)[number];
/** O endereço de cada tema é o nome dele, igual nos três idiomas: /temas/reserve, /en/themes/reserve. */
export const themeSlug = (id: string) => (skins[id]?.label ?? id).toLowerCase().replace(/[^a-z0-9]+/g, "-");
/** Id do tema da galeria a partir do trecho do endereço. */
export const themeIdBySlug = (slug: string | undefined): GalleryId | undefined => galleryIds.find((id) => themeSlug(id) === slug);
export const themeName = (id: string) => skins[id]?.label ?? id;
