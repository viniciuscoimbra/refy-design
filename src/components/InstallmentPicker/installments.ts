// Cálculo puro do InstallmentPicker: parcelas pela tabela Price (juros compostos) e sem juros até N.
// Sem imports e em TypeScript apagável: o teste carrega direto e packages/native guarda cópia idêntica
// (src/pure/installments.ts, conferida no smoke test do pacote).
//
// Arredondamento, sempre em centavos inteiros:
// - Sem juros: a parcela é o valor dividido por n, arredondado PARA BAIXO no centavo; o resto
//   (menos de n centavos) vai para a 1ª parcela (`firstAmount`). O total é o valor exato:
//   R$ 499,00 em 12x = 11 × R$ 41,58 + 1ª de R$ 41,62 = R$ 499,00.
// - Com juros: a parcela é a da tabela Price arredondada ao centavo mais próximo (meio para cima),
//   e o total é parcela × n, sem ajuste: é o que a pessoa paga de fato.
// Em todos os casos, total = amount × (count − 1) + firstAmount (firstAmount = amount quando não há ajuste).

/** One computed installment option. */
export interface InstallmentQuote {
  /** Number of installments. */
  count: number;
  /** Amount of each installment, in currency units, rounded to the cent. */
  amount: number;
  /** Amount of the first installment when it absorbs the rounding remainder of an interest-free split. Omitted when it equals `amount`. */
  firstAmount?: number;
  /** Total paid: `amount × count`, plus the remainder in the first installment. */
  total: number;
  /** Monthly interest rate applied, as a fraction (0.0199 = 1.99%). 0 means interest-free. */
  rate: number;
}

/** Input of `computeInstallments`. */
export interface InstallmentPlanInput {
  /** Amount to split, in currency units (e.g. 499 or 499.9). */
  amount: number;
  /** Monthly interest rate as a fraction (0.0199 = 1.99%). Default 0. */
  monthlyRate?: number;
  /** Largest number of installments. Default 12. */
  maxInstallments?: number;
  /** Options up to this count are interest-free. Default 1 (only the single payment). */
  interestFreeUpTo?: number;
  /** Options whose installment would fall below this amount are left out. Default 0. */
  minInstallmentAmount?: number;
}

const toCents = (value: number) => Math.round(value * 100);
const fromCents = (cents: number) => cents / 100;

/** One option: `count` installments of `amount` (in units) at the monthly `rate`. */
export function quoteInstallment(amount: number, count: number, rate = 0): InstallmentQuote {
  const principal = toCents(amount);
  const n = Math.max(1, Math.floor(count));
  if (!(rate > 0) || n === 1) {
    const each = Math.floor(principal / n);
    const first = principal - each * (n - 1);
    return { count: n, amount: fromCents(each), ...(first !== each ? { firstAmount: fromCents(first) } : {}), total: fromCents(principal), rate: 0 };
  }
  // Tabela Price: PMT = PV · i / (1 − (1 + i)^−n).
  const each = Math.round((principal * rate) / (1 - (1 + rate) ** -n));
  return { count: n, amount: fromCents(each), total: fromCents(each * n), rate };
}

/**
 * Options from 1 to `maxInstallments`: interest-free up to `interestFreeUpTo`, then the Price
 * table at `monthlyRate`. Options whose installment is below `minInstallmentAmount` are left out
 * (the single payment always stays).
 */
export function computeInstallments({ amount, monthlyRate = 0, maxInstallments = 12, interestFreeUpTo = 1, minInstallmentAmount = 0 }: InstallmentPlanInput): InstallmentQuote[] {
  if (!(amount > 0)) return [];
  const quotes: InstallmentQuote[] = [];
  for (let n = 1; n <= Math.max(1, Math.floor(maxInstallments)); n += 1) {
    const quote = quoteInstallment(amount, n, n <= interestFreeUpTo ? 0 : monthlyRate);
    if (n > 1 && quote.amount < minInstallmentAmount) continue;
    quotes.push(quote);
  }
  return quotes;
}
