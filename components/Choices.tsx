import type { ReactNode } from "react";
export function Choices<T extends string | number>({
  title,
  options,
  value,
  onPick,
  pills = false,
}: {
  title: string;
  options: readonly (readonly [T, ReactNode])[];
  value?: T;
  onPick: (id: T) => void;
  pills?: boolean;
}) {
  return (
    <fieldset>
      <legend>{title}</legend>
      <div className={"choices " + (pills ? "pills" : "")}>
        {options.map(([id, text]) => (
          <label key={id} className="choice">
            <input
              type="radio"
              name={title}
              value={id}
              checked={id === value}
              required
              onChange={() => onPick(id)}
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
