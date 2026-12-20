// Contrato do QRCode (curadoria lote 2, 20/12/2026): Pix, ingresso, login no celular.
// Codificador próprio em src/lib/qr.ts, sem dependência. Web e Mobile implementam o mesmo.
import type { ReactNode } from "react";

/** Error correction level: L recovers about 7% of the symbol, M 15%, Q 25%, H 30%. */
export type QRCodeLevel = "L" | "M" | "Q" | "H";

/** Props for the QRCode component. */
export interface QRCodeCoreProps {
  /** Text to encode, e.g. a Pix BR Code, a ticket id or a login link. UTF-8, up to about 1,000 bytes at level M. */
  value: string;
  /** Accessible name of the image, e.g. "Pix QR code for R$ 10.00". Say what scanning it does. */
  label: string;
  /** Width and height in px, quiet zone included. Default 192. */
  size?: number;
  /** Error correction level. Default "M"; `icon` forces "H". */
  level?: QRCodeLevel;
  /** Quiet zone around the code, in modules. Default 4, the minimum most readers need. */
  margin?: number;
  /** Small mark in the center, on a light plate. Forces level "H" so the code still reads. */
  icon?: ReactNode;
  /** Text below the code, e.g. "Scan with your bank app". */
  caption?: ReactNode;
}
