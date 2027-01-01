// A row of choices with a marker that slides to the chosen one. options: [value, label, spoken name]
export function Segments({ name, options, value, onChange }) {
  return (
    <div className="segments" style={{ '--count': options.length, '--chosen': options.findIndex(([option]) => option === value) }}>
      {options.map(([option, label, spoken]) => (
        <label key={option}>
          <input type="radio" name={name} aria-label={spoken} checked={value === option} onChange={() => onChange(option)} />
          <span>{label}</span>
        </label>
      ))}
    </div>
  );
}
