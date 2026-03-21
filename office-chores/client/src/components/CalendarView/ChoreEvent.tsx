import type { ChoreOccurrence } from '../../types';

const PRIORITY_COLORS: Record<string, string> = {
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#22c55e',
};

interface Props {
  event: {
    resource: ChoreOccurrence;
  };
  onToggleDone: (occ: ChoreOccurrence) => void;
  onEdit: (occ: ChoreOccurrence) => void;
}

export default function ChoreEvent({ event, onToggleDone, onEdit }: Props) {
  const occ = event.resource;

  return (
    <div
      className={`chore-event${occ.done ? ' done' : ''}`}
      style={{ borderLeftColor: occ.assignee_color || '#94a3b8' }}
      onClick={() => onEdit(occ)}
    >
      <span
        className="priority-dot"
        style={{ background: PRIORITY_COLORS[occ.priority] }}
        title={`${occ.priority} priority`}
      />
      <span className="event-title">{occ.title}</span>
      {occ.assignee_name && (
        <span className="event-assignee">{occ.assignee_name}</span>
      )}
      <input
        type="checkbox"
        className="event-done"
        checked={occ.done}
        title={occ.done ? 'Mark undone' : 'Mark done'}
        onClick={(e) => e.stopPropagation()}
        onChange={() => onToggleDone(occ)}
      />
    </div>
  );
}
