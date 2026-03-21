import { useState, useEffect } from 'react';
import type { Chore, ChoreFormData, Priority, RecurrenceType } from '../../types';
import { useMembers } from '../../hooks/useMembers';
import { useCreateChore, useUpdateChore, useDeleteChore } from '../../hooks/useChores';
import RecurrenceFields from './RecurrenceFields';

interface Props {
  chore?: Chore | null;
  defaultDate?: string;
  onClose: () => void;
}

const emptyForm = (defaultDate?: string): ChoreFormData => ({
  title: '',
  notes: '',
  priority: 'Medium',
  assignee_id: null,
  start_date: defaultDate || new Date().toISOString().slice(0, 10),
  end_date: '',
  recurrence_type: 'none',
  recurrence_days: [],
});

export default function ChoreModal({ chore, defaultDate, onClose }: Props) {
  const { data: members = [] } = useMembers();
  const createChore = useCreateChore();
  const updateChore = useUpdateChore();
  const deleteChore = useDeleteChore();

  const [form, setForm] = useState<ChoreFormData>(emptyForm(defaultDate));

  useEffect(() => {
    if (chore) {
      setForm({
        title: chore.title,
        notes: chore.notes ?? '',
        priority: chore.priority,
        assignee_id: chore.assignee_id,
        start_date: chore.start_date,
        end_date: chore.end_date ?? '',
        recurrence_type: chore.recurrence_type,
        recurrence_days: chore.recurrence_days
          ? JSON.parse(chore.recurrence_days)
          : [],
      });
    }
  }, [chore]);

  const set = <K extends keyof ChoreFormData>(key: K, value: ChoreFormData[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: ChoreFormData = {
      ...form,
      recurrence_days: form.recurrence_type === 'weekly' ? form.recurrence_days : [],
    };
    if (chore) {
      await updateChore.mutateAsync({ id: chore.id, data: payload });
    } else {
      await createChore.mutateAsync(payload);
    }
    onClose();
  };

  const handleDelete = async () => {
    if (!chore) return;
    if (confirm(`Delete "${chore.title}"? This cannot be undone.`)) {
      await deleteChore.mutateAsync(chore.id);
      onClose();
    }
  };

  const isPending = createChore.isPending || updateChore.isPending || deleteChore.isPending;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{chore ? 'Edit Chore' : 'Add Chore'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              required
              maxLength={120}
              placeholder="e.g. Clean the coffee machine"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Assignee</label>
              <select
                value={form.assignee_id ?? ''}
                onChange={(e) =>
                  set('assignee_id', e.target.value ? Number(e.target.value) : null)
                }
              >
                <option value="">Unassigned</option>
                {members.map((m: { id: number; name: string; color: string }) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Priority</label>
              <select
                value={form.priority}
                onChange={(e) => set('priority', e.target.value as Priority)}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Start Date *</label>
              <input
                type="date"
                value={form.start_date}
                onChange={(e) => set('start_date', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>End Date</label>
              <input
                type="date"
                value={form.end_date}
                onChange={(e) => set('end_date', e.target.value)}
                min={form.start_date}
              />
            </div>
          </div>

          <RecurrenceFields
            recurrenceType={form.recurrence_type}
            recurrenceDays={form.recurrence_days}
            onTypeChange={(t: RecurrenceType) => set('recurrence_type', t)}
            onDaysChange={(days: number[]) => set('recurrence_days', days)}
          />

          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              rows={3}
              placeholder="Optional instructions or details..."
            />
          </div>

          <div className="modal-actions">
            {chore && (
              <button
                type="button"
                className="btn-danger"
                onClick={handleDelete}
                disabled={isPending}
              >
                Delete
              </button>
            )}
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isPending}>
              {chore ? 'Save Changes' : 'Add Chore'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
