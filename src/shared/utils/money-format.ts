
const intl = new Intl.NumberFormat('pt-BR', {
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function floatToMoney<B extends boolean = false>(value: number = 0, nullable: B = false as B): B extends true ? string | null : string {
  if (nullable && value === 0) return null as B extends true ? string | null : string;

  return intl.format(value || 0);
}

export function moneyToFloat(value?: string | number) {
  if (typeof value === 'number') return value;

  value = value?.toString();
  if (!value) return undefined;
  const normalized = value.replace(/\./g, '').replace(',', '.');
  return parseFloat(normalized);
}

export function expectEmpty(value?: string | number | null) {
  if (['0', '0,00', '0.00'].includes(String(value))) return '0';
  return value;
}

const toNumeric = (value: number | NumberFormat) => (value instanceof NumberFormat ? value.toFloat() ?? 0 : value);

export class NumberFormat {
  private formatter: Intl.NumberFormat;

  constructor(
    private readonly value: number | string,
    private readonly locale = 'pt-BR',
    private readonly options: Intl.NumberFormatOptions = {
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) {
    this.formatter = new Intl.NumberFormat(this.locale, this.options);
  }

  toMoney() {
    const value = (typeof this.value === 'string') ? Number(this.value) : this.value;
    return this.formatter.format(value || 0);
  }

  remainder(income: number, expense: number, saving: number) {
    return income - expense - saving;
  }

  toFloat(defaultValue?: undefined | number) {
    if (typeof this.value === 'number') return this.value;

    const value = this.value?.toString();
    if (!value) return defaultValue;
    const normalized = value.replace(/\./g, '').replace(',', '.');
    return parseFloat(normalized);
  }

  toInt() {
    const value = (typeof this.value === 'string') ? Number(this.value) : this.value;
    return Math.floor(value || 0);
  }

  percentage(total: number, round = 0) {
    const value = (typeof this.value === 'string') ? Number(this.value) : this.value;
    return (total ? (value / total * 100) : 0).toFixed(round);
  }

  /** Percentual que este valor representa sobre `total`. */
  percentOf(total: number | NumberFormat) {
    const base = toNumeric(total);
    return new NumberFormat(base ? ((this.toFloat() ?? 0) / base) * 100 : 0);
  }

  minus(...values: (number | NumberFormat)[]) {
    const subtracted = values.reduce<number>((acc, value) => acc + toNumeric(value), 0);
    return new NumberFormat((this.toFloat() ?? 0) - subtracted);
  }

  /** Variação percentual deste valor em relação a `previous`. `null` quando não há base. */
  variationFrom(previous: NumberFormat) {
    const base = previous.toFloat() ?? 0;
    if (!base) return null;
    return new NumberFormat((((this.toFloat() ?? 0) - base) / Math.abs(base)) * 100);
  }

  /** Média das variações entre cada valor da série e o anterior. `null` sem pares válidos. */
  static averageVariation(series: NumberFormat[]) {
    const variations = series
      .slice(1)
      .map((value, index) => value.variationFrom(series[index])?.toFloat())
      .filter((variation): variation is number => variation !== undefined);

    if (variations.length === 0) return null;
    return new NumberFormat(variations.reduce((acc, variation) => acc + variation, 0) / variations.length);
  }

  static money(value: string | number) {
    return new NumberFormat(value).toMoney();
  }
}

export const ZERO = new NumberFormat(0);