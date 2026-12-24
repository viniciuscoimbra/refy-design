// Conta do SignaturePad, igual na web e no celular (packages/native/src/pure/signature.ts é cópia).
// Os tipos repetem os do contrato (contracts/signature-pad.ts) para este arquivo ser igual nas duas cópias.
type SignaturePoint = [x: number, y: number];
type SignatureValue = { kind: "drawn"; strokes: SignaturePoint[][] } | { kind: "typed"; text: string };

export const PAD = { width: 600, height: 200, baseline: 150 };

/** Uma assinatura vale quando tem um traço com dois pontos ou um nome com letra; o resto é null. */
export function normalize(value: SignatureValue | null | undefined): SignatureValue | null {
  if (!value) return null;
  if (value.kind === "typed") return value.text.trim() ? value : null;
  const strokes = value.strokes.filter((stroke) => stroke.length > 0);
  return strokes.length ? { kind: "drawn", strokes } : null;
}

/** Ponto da tela (relativo à caixa) no espaço 600×200, com uma casa decimal. */
export function toPad(x: number, y: number, width: number, height: number): SignaturePoint {
  const round = (n: number) => Math.round(n * 10) / 10;
  return [round(Math.min(Math.max((x / width) * PAD.width, 0), PAD.width)), round(Math.min(Math.max((y / height) * PAD.height, 0), PAD.height))];
}

/** Caminho SVG de um traço: um ponto vira um pingo; vários, uma linha suavizada pelos pontos médios. */
export function strokePath(points: SignaturePoint[]) {
  if (!points.length) return "";
  const [first, ...rest] = points;
  if (!rest.length) return `M${first[0]} ${first[1]}l0.1 0`;
  let d = `M${first[0]} ${first[1]}`;
  for (let i = 0; i < rest.length - 1; i++) {
    const [x, y] = rest[i];
    const [nx, ny] = rest[i + 1];
    d += `Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  const last = rest[rest.length - 1];
  return `${d}L${last[0]} ${last[1]}`;
}

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/**
 * A assinatura em SVG, para guardar ou mandar ao servidor. A digitada sai em <text> com a fonte
 * cursiva do sistema: quem a abrir sem essa fonte vê a mesma letra em outra cursiva.
 */
export function signatureToSvg(value: SignatureValue | null, options: { color?: string } = {}) {
  // Sem cor pedida, currentColor: aberto sozinho o SVG sai preto; dentro de uma página, na cor do texto.
  const color = options.color ?? "currentColor";
  const signature = normalize(value);
  const body = !signature
    ? ""
    : signature.kind === "drawn"
      ? signature.strokes.map((s) => `<path d="${strokePath(s)}"/>`).join("")
      : `<text x="${PAD.width / 2}" y="${PAD.baseline - 10}" text-anchor="middle" font-family="'Segoe Script','Snell Roundhand','Brush Script MT',cursive" font-size="64" fill="${color}" stroke="none">${escape(signature.text.trim())}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAD.width} ${PAD.height}" width="${PAD.width}" height="${PAD.height}"><g fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}

export const CURSIVE = "'Segoe Script', 'Snell Roundhand', 'Brush Script MT', cursive";
