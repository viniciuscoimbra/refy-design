import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { photos } from "../../blocks/photos";
import { Button } from "../Button";
import { ImageCropper } from "./ImageCropper";
import { cropImageToDataURL } from "./crop";
import type { CropArea } from "./crop";

/** Crops, shows the area in image pixels and makes the final picture with `cropImageToDataURL`. */
function ProfilePhoto() {
  const [area, setArea] = useState<CropArea | null>(null);
  const [result, setResult] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: "var(--space-4)", justifyItems: "start" }}>
      <ImageCropper src={photos.personAna} defaultZoom={1.4} preview onCropComplete={setArea} label="Profile photo" />
      <p style={{ margin: 0, color: "var(--ink-2)", fontSize: "var(--text-sm)" }}>
        {area ? `x ${area.x}, y ${area.y}, ${area.width} × ${area.height} px` : "Loading the photo"}
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
        <Button onClick={async () => area && setResult(await cropImageToDataURL(photos.personAna, area, { width: 160, shape: "circle" }))} disabled={!area}>
          Save photo
        </Button>
        {result && <img src={result} alt="Saved photo" width={56} height={56} style={{ borderRadius: "50%" }} />}
      </div>
    </div>
  );
}

const meta = {
  id: "components-organisms-imagecropper",
  title: "Components/Organisms/ImageCropper",
  component: ImageCropper,
  tags: ["autodocs"],
  args: { src: photos.personAna },
} satisfies Meta<typeof ImageCropper>;
export default meta;
type Story = StoryObj<typeof ImageCropper>;

/** Round frame for a profile photo, with the preview, the crop in pixels and the saved picture. */
export const Padrao: Story = { name: "Default", render: () => <ProfilePhoto /> };

/** Square frame, as for a team page or a badge photo. */
export const Quadrado: Story = { name: "Square frame", args: { shape: "rect", src: photos.personBruno, defaultZoom: 1.5 } };

/** A wide cover: the aspect is 3 to 1 and the frame follows it. */
export const Capa: Story = {
  name: "Wide cover",
  args: { shape: "rect", aspect: 3, src: photos.homeStudio, maxZoom: 4 },
  decorators: [(Story) => <div style={{ ["--image-cropper-size" as string]: "480px" }}><Story /></div>],
};

/** Zoom kept in state, with buttons outside the cropper. */
function ControlledZoom() {
  const [zoom, setZoom] = useState(1);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", justifyItems: "start" }}>
      <ImageCropper src={photos.personClara} zoom={zoom} onZoomChange={setZoom} maxZoom={2.5} />
      <div style={{ display: "flex", gap: "var(--space-2)" }}>
        <Button variant="secondary" onClick={() => setZoom(1)}>Fit</Button>
        <Button variant="secondary" onClick={() => setZoom(2)}>Close-up</Button>
      </div>
    </div>
  );
}
/** Your app holds the zoom: the buttons outside and the slider inside stay in step. */
export const ZoomControlado: Story = { name: "Zoom from your app", render: () => <ControlledZoom /> };
