// Lógica pura do PaymentCardInput (bandeira, Luhn, grupos, validade) e do codificador QR (src/lib/qr.ts),
// conferida contra vetores da especificação ISO/IEC 18004. A leitura real do QR é provada no navegador
// em tests/curated-payment-qrcode.spec.ts (BarcodeDetector do Chromium).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  alignmentPositions, dataCodewords, encodeQR, formatBits, qrCapacity, qrPath, rsDivisor, rsRemainder, versionBits,
} from "../src/lib/qr.ts";
import {
  cardNumberError, cvcError, detectBrand, expiryError, formatCardNumber, formatExpiry, luhn,
} from "../src/components/PaymentCardInput/card.ts";

test("Reed-Solomon: 1-M de \"HELLO WORLD\" dá os 10 bytes de correção do exemplo da norma", () => {
  const data = [0x20, 0x5b, 0x0b, 0x78, 0xd1, 0x72, 0xdc, 0x4d, 0x43, 0x40, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11];
  assert.deepEqual(rsRemainder(data, rsDivisor(10)), [0xc4, 0x23, 0x27, 0x77, 0xeb, 0xd7, 0xe7, 0xe2, 0x5d, 0x17]);
});

test("formato (nível + máscara) e versão seguem as tabelas da norma", () => {
  const table = {
    L: ["111011111000100", "111001011110011", "111110110101010", "111100010011101", "110011000101111", "110001100011000", "110110001000001", "110100101110110"],
    M: ["101010000010010", "101000100100101", "101111001111100", "101101101001011", "100010111111001", "100000011001110", "100111110010111", "100101010100000"],
  };
  for (const [level, rows] of Object.entries(table)) rows.forEach((bits, mask) => assert.equal(formatBits(level, mask).toString(2).padStart(15, "0"), bits, `${level}${mask}`));
  assert.equal(formatBits("Q", 0).toString(2).padStart(15, "0"), "011010101011111");
  assert.equal(formatBits("H", 0).toString(2).padStart(15, "0"), "001011010001001");
  assert.equal(versionBits(7), 0x07c94);
  assert.equal(versionBits(8), 0x085bc);
  assert.equal(versionBits(10), 0x0a4d3);
});

test("capacidade em bytes e padrões de alinhamento batem com a norma (versões 1, 10 e 25)", () => {
  assert.deepEqual(["L", "M", "Q", "H"].map((l) => qrCapacity(l, 1)), [17, 14, 11, 7]);
  assert.deepEqual(["L", "M", "Q", "H"].map((l) => qrCapacity(l, 10)), [271, 213, 151, 119]);
  assert.deepEqual(["L", "M", "Q", "H"].map((l) => qrCapacity(l, 25)), [1273, 997, 715, 535]);
  assert.equal(dataCodewords(5, "Q"), 62);
  assert.deepEqual(alignmentPositions(1), []);
  assert.deepEqual(alignmentPositions(2), [6, 18]);
  assert.deepEqual(alignmentPositions(7), [6, 22, 38]);
  assert.deepEqual(alignmentPositions(25), [6, 32, 58, 84, 110]);
});

test("encodeQR escolhe a menor versão, desenha os localizadores e recusa o que não cabe", () => {
  const m = encodeQR("HELLO WORLD", "M");
  assert.equal(m.version, 1);
  assert.equal(m.size, 21);
  // Localizador 7×7 nos três cantos, com separador claro.
  for (const [x0, y0] of [[0, 0], [14, 0], [0, 14]]) {
    assert.equal(m.modules[y0][x0], true);
    assert.equal(m.modules[y0 + 1][x0 + 1], false);
    assert.equal(m.modules[y0 + 3][x0 + 3], true);
  }
  assert.equal(m.modules[13][8], true, "módulo escuro fixo em (8, 4V+9)");
  assert.equal(encodeQR("x".repeat(qrCapacity("M")), "M").version, 25);
  assert.throws(() => encodeQR("x".repeat(qrCapacity("M") + 1), "M"), RangeError);
  assert.equal(encodeQR("Pão", "H").version, 1);
  // Uma corrida por trecho escuro de cada linha, dentro da zona de silêncio.
  assert.match(qrPath(m, 4), /^M4 4h7v1h-7z/);
});

test("o BR Code Pix de exemplo das stories tem CRC16 válido", () => {
  const story = readFileSync("src/components/QRCode/QRCode.stories.tsx", "utf8");
  const pix = /const PIX = "([^"]+)"/.exec(story)[1];
  const crc = (s) => {
    let c = 0xffff;
    for (const b of Buffer.from(s, "utf8")) {
      c ^= b << 8;
      for (let i = 0; i < 8; i++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
    }
    return c.toString(16).toUpperCase().padStart(4, "0");
  };
  assert.equal(crc("123456789"), "29B1");
  assert.ok(pix.includes("0014br.gov.bcb.pix0115pix@example.com"));
  assert.equal(pix.slice(-4), crc(pix.slice(0, -4)));
});

test("bandeira pelo prefixo, com os BINs de Elo e Hipercard antes dos genéricos", () => {
  assert.equal(detectBrand("4242 4242 4242 4242"), "visa");
  assert.equal(detectBrand("5555 5555 5555 4444"), "mastercard");
  assert.equal(detectBrand("3782 822463 10005"), "amex");
  // Só prefixos: nenhum número completo além dos três públicos.
  const prefixes = { "636368": "elo", "504175": "elo", "438935": "elo", "606282": "hipercard", "384100": "hipercard", "6011": "discover", "65": "discover", "36": "diners", "300": "diners", "2221": "mastercard", "2720": "mastercard", "4": "visa", "9": "unknown", "": "unknown" };
  for (const [prefix, brand] of Object.entries(prefixes)) assert.equal(detectBrand(prefix), brand, prefix);
});

test("Luhn aceita os números de teste públicos e recusa um dígito trocado", () => {
  for (const n of ["4242424242424242", "5555555555554444", "378282246310005"]) {
    assert.equal(luhn(n), true, n);
    assert.equal(luhn(n.slice(0, -1) + ((Number(n.at(-1)) + 1) % 10)), false, n);
    assert.equal(cardNumberError(n), null);
  }
  assert.equal(cardNumberError("424242424242424"), "incomplete");
  assert.equal(cardNumberError("4242424242424241"), "invalid");
});

test("grupos conforme a bandeira e corte no tamanho máximo", () => {
  assert.equal(formatCardNumber("4242424242424242"), "4242 4242 4242 4242");
  assert.equal(formatCardNumber("378282246310005"), "3782 822463 10005");
  assert.equal(formatCardNumber("3782822463100059999"), "3782 822463 10005");
  assert.equal(formatCardNumber("5555 5555-5555 4444"), "5555 5555 5555 4444");
  assert.equal(formatCardNumber("42"), "42");
});

test("validade MM/AA: formata ao digitar, recusa mês inválido e cartão vencido", () => {
  assert.equal(formatExpiry("4"), "04");
  assert.equal(formatExpiry("1"), "1");
  assert.equal(formatExpiry("1230"), "12/30");
  assert.equal(formatExpiry("12/2030"), "12/30");
  assert.equal(formatExpiry("12 / 30"), "12/30");
  const now = new Date(2026, 11, 20); // 20/12/2026
  assert.equal(expiryError("12/26", now), null, "vale até o fim do mês");
  assert.equal(expiryError("11/26", now), "expired");
  assert.equal(expiryError("13/30", now), "invalid");
  assert.equal(expiryError("00/30", now), "invalid");
  assert.equal(expiryError("12/2", now), "incomplete");
  assert.equal(cvcError("123", "visa"), null);
  assert.equal(cvcError("123", "amex"), "incomplete");
  assert.equal(cvcError("1234", "amex"), null);
});
