const PATHS = {
  valid: 'M4 10.5l4 4 8-9',
  invalid: 'M5 5l10 10M15 5L5 15',
  down: 'M5 8l5 5 5-5',
  info: 'M10 2.5a7.5 7.5 0 1 0 0 15a7.5 7.5 0 1 0 0-15M10 9.5v4M10 6.5v.01',
  lock: 'M5 9.5h10v7H5zM7 9.5V7a3 3 0 0 1 6 0v2.5',
};

export default function Icon({ name }) {
  return (
    <svg className={`icon icon-${name}`} viewBox="0 0 20 20" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
