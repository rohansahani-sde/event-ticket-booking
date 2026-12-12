import { getDateBlockParts } from '../../utils/formatters';

/**
 * Small navy bordered square (56px) displaying gold month text and white day number.
 */
export function DateBlock({ date, muted = false, className = '' }) {
  const { month, day } = getDateBlockParts(date);

  return (
    <div
      aria-hidden="true"
      className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg border border-ink-700 bg-ink-900 text-center ${
        muted ? 'opacity-70' : ''
      } ${className}`.trim()}
    >
      <span className="text-[11px] font-medium uppercase leading-none tracking-wider text-gold-500">
        {month}
      </span>
      <span
        className={`mt-1 text-xl font-semibold leading-none ${
          muted ? 'text-on-dark-muted' : 'text-white'
        }`}
      >
        {day}
      </span>
    </div>
  );
}

export default DateBlock;
