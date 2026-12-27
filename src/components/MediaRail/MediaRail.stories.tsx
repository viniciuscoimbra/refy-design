import type { Meta, StoryObj } from "@storybook/react";
import { MediaRail } from "./MediaRail";
import type { MediaRailItem } from "./MediaRail";
import { photos } from "../../blocks/photos";
import { Money } from "../Money";

const img = (src: string) => <img src={src} alt="" loading="eager" />;
const shop: MediaRailItem[] = [
  { title: "Ceramic teapot", subtitle: "Kitchen", meta: <Money value={48} />, media: img(photos.shopTeapot), href: "#teapot" },
  { title: "Linen notebook", subtitle: "Stationery", meta: <Money value={16} />, media: img(photos.shopNotebook), href: "#notebook" },
  { title: "Stoneware mug", subtitle: "Kitchen", meta: <Money value={22} />, media: img(photos.shopMug), href: "#mug" },
  { title: "Brass desk lamp", subtitle: "Lighting", meta: <Money value={120} />, media: img(photos.shopLamp), href: "#lamp" },
  { title: "Wool blanket", subtitle: "Home", meta: <Money value={89} />, media: img(photos.shopBlanket), href: "#blanket" },
  { title: "Glass vase", subtitle: "Home", meta: <Money value={34} />, media: img(photos.shopVase), href: "#vase" },
];

const meta = {
  id: "components-molecules-mediarail",
  title: "Components/Molecules/MediaRail",
  component: MediaRail,
  tags: ["autodocs"],
  decorators: [(Story) => <div style={{ width: "min(100%, 560px)" }}><Story /></div>],
} satisfies Meta<typeof MediaRail>;
export default meta;
type Story = StoryObj<typeof MediaRail>;

// Vitrine de uma loja: cartões que rolam de lado, com a borda de saída esmaecida.
export const Padrao: Story = { name: "Default", args: { label: "Recently viewed", items: shop } };

/** Playlists with a corner badge and no link: the badge is decoration and stays hidden from screen readers. */
export const ComSelo: Story = {
  name: "With badge",
  args: {
    label: "Made for you",
    items: [
      { title: "Sunday morning", subtitle: "32 songs", media: img(photos.coverSunday), badge: "♪" },
      { title: "Coast road", subtitle: "48 songs", media: img(photos.coverCoast), badge: "♪" },
      { title: "Neon nights", subtitle: "27 songs", media: img(photos.coverNeon), badge: "♪" },
      { title: "High plains", subtitle: "40 songs", media: img(photos.coverPlateau), badge: "♪" },
    ],
  },
};

/** Homes for rent: three lines per card, with the price as the closing detail. */
export const Imoveis: Story = {
  name: "Homes",
  args: {
    label: "Homes near you",
    items: [
      { title: "Penthouse with terrace", subtitle: "3 bedrooms · 140 m²", meta: <><Money value={3200} /> / month</>, media: img(photos.homePenthouse), href: "#penthouse" },
      { title: "Quiet two-bedroom", subtitle: "2 bedrooms · 78 m²", meta: <><Money value={1850} /> / month</>, media: img(photos.homeQuiet), href: "#quiet" },
      { title: "Bright studio", subtitle: "1 room · 34 m²", meta: <><Money value={1100} /> / month</>, media: img(photos.homeStudio), href: "#studio" },
      { title: "Flat with balcony", subtitle: "2 bedrooms · 85 m²", meta: <><Money value={2050} /> / month</>, media: img(photos.homeBalcony), href: "#balcony" },
    ],
  },
};
