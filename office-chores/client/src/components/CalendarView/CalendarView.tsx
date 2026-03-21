import { useMemo, useCallback } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import type { Event } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import type { ChoreOccurrence } from '../../types';
import { useCalendar, useToggleCompletion } from '../../hooks/useCalendar';
import ChoreEvent from './ChoreEvent';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales: { 'en-US': enUS },
});

interface CalendarEvent extends Event {
  resource: ChoreOccurrence;
}

interface Props {
  year: number;
  month: number;
  currentDate: Date;
  onNavigate: (date: Date) => void;
  onEditChore: (occ: ChoreOccurrence) => void;
  onAddChore: (date: string) => void;
}

export default function CalendarView({
  year,
  month,
  currentDate,
  onNavigate,
  onEditChore,
  onAddChore,
}: Props) {
  const { data: occurrences = [], isLoading } = useCalendar(year, month);
  const toggleCompletion = useToggleCompletion(year, month);

  const events: CalendarEvent[] = useMemo(() =>
    occurrences.map((occ: ChoreOccurrence) => ({
      title: occ.title,
      start: new Date(occ.occurrence_date + 'T00:00:00'),
      end: new Date(occ.occurrence_date + 'T00:00:00'),
      allDay: true,
      resource: occ,
    })),
    [occurrences]
  );

  const handleToggleDone = useCallback((occ: ChoreOccurrence) => {
    toggleCompletion.mutate({
      chore_id: occ.chore_id,
      occurrence_date: occ.occurrence_date,
      done: !occ.done,
    });
  }, [toggleCompletion]);

  const EventComponent = useCallback(
    (props: { event: CalendarEvent }) => (
      <ChoreEvent
        event={props.event}
        onToggleDone={handleToggleDone}
        onEdit={onEditChore}
      />
    ),
    [handleToggleDone, onEditChore]
  );

  return (
    <div className={`calendar-container${isLoading ? ' loading' : ''}`}>
      <Calendar
        localizer={localizer}
        events={events}
        date={currentDate}
        view="month"
        views={['month']}
        onNavigate={onNavigate}
        onSelectSlot={(slot) => {
          const d = slot.start;
          const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          onAddChore(dateStr);
        }}
        selectable
        components={{ event: EventComponent as never }}
        style={{ height: '100%' }}
      />
    </div>
  );
}
