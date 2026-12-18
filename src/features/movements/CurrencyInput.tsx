import { NumericFormat } from "react-number-format";

interface CurrencyInputProps {
  value: string;
  onValueChange: (value: string) => void;
}

export function CurrencyInput({ value, onValueChange }: CurrencyInputProps) {
  return (
    <NumericFormat
      id="amount"
      name="amount"
      value={value}
      valueIsNumericString
      onValueChange={(values) => onValueChange(values.value)}
      thousandSeparator=","
      decimalSeparator="."
      decimalScale={2}
      fixedDecimalScale
      allowNegative={false}
      inputMode="decimal"
      placeholder="0.00"
      className="field"
      required
      aria-describedby="amount-help"
    />
  );
}
