interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  name: string;
  legend: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  hideLegend?: boolean;
}

export function Segmented<T extends string>({ name, legend, value, options, onChange, hideLegend }: Props<T>) {
  return (
    <fieldset className="segmented">
      <legend className={hideLegend ? 'sr-only' : 'field__label'}>{legend}</legend>
      <div className="segmented__track">
        {options.map((option) => (
          <label key={option.value} className={value === option.value ? 'is-on' : ''}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
