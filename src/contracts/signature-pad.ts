// Contrato do SignaturePad (curadoria lote 7, 24/12/2026): área para assinar com dedo, caneta ou
// mouse, ou digitar o nome como assinatura. Web e Mobile implementam o mesmo contrato e o mesmo valor.

/** A point of a stroke, in the pad's own space: 600 wide and 200 high, whatever size it is drawn at. */
export type SignaturePoint = [x: number, y: number];

/** One signature, drawn or typed: the same shape on the web and on mobile. There is no empty value: no signature is null. */
export type SignatureValue = { kind: "drawn"; strokes: SignaturePoint[][] } | { kind: "typed"; text: string };

/** Props for the SignaturePad component. */
export interface SignaturePadCoreProps {
  /** Name of the pad, read by screen readers, e.g. "Signature". */
  label: string;
  /** Who signs, printed under the line, e.g. "Ana Souza". */
  signer?: string;
  /** The signature, when the parent controls it; null when there is none. */
  value?: SignatureValue | null;
  /** First signature, when it controls itself. */
  defaultValue?: SignatureValue | null;
  /** Called after each stroke, Undo, Clear or typed letter, with null when nothing is left. */
  onChange?: (value: SignatureValue | null) => void;
  /** Offers typing the name instead of drawing, the way in for keyboard and screen reader users. Default true. */
  allowTyped?: boolean;
  disabled?: boolean;
  /** Says "Sign to continue" after the pad was left empty. */
  required?: boolean;
  /** Help text below the pad. */
  hint?: string;
}
