import type { RecurrenceType } from '../../types';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface Props {
  recurrenceType: RecurrenceType;
  recurrenceDays: number[];
  onTypeChange: (t: RecurrenceType) => void;
  onDaysChange: (days: number[]) => void;
}

export default function RecurrenceFields({
  recurrenceType,
  recurrenceDays,
  onTypeChange,
  onDaysChange,
}: Props) {
  const toggleDay = (dow: number) => {
    onDaysChange(
      recurrenceDays.includes(dow)
        ? recurrenceDays.filter((d) => d !== dow)
        : [...recurrenceDays, dow].sort()
    );
  };

  return (
    <div className="recurrence-fields">
      <label>Recurrence</label>
      <div className="recurrence-types">
        {(['none', 'daily', 'weekly'] as RecurrenceType[]).map((t) => (
          <label key={t} className="radio-label">
            <input
              type="radio"
              name="recurrence_type"
              value={t}
              checked={recurrenceType === t}
              onChange={() => onTypeChange(t)}
            />
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </label>
        ))}
      </div>
      {recurrenceType === 'weekly' && (
        <div className="day-checkboxes">
          {DAYS.map((day, i) => (
            <label key={i} className="day-label">
              <input
                type="checkbox"
                checked={recurrenceDays.includes(i)}
                onChange={() => toggleDay(i)}
              />
              {day}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
