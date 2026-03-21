import { useState } from 'react';
import { useMembers, useCreateMember, useDeleteMember } from '../../hooks/useMembers';

const PRESET_COLORS = [
  '#4A90D9', '#E57373', '#81C784', '#FFB74D',
  '#BA68C8', '#4DB6AC', '#F06292', '#90A4AE',
];

export default function MembersPanel() {
  const { data: members = [] } = useMembers();
  const createMember = useCreateMember();
  const deleteMember = useDeleteMember();

  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await createMember.mutateAsync({ name: name.trim(), color });
    setName('');
  };

  return (
    <aside className="members-panel">
      <h2>Team Members</h2>

      <ul className="member-list">
        {members.length === 0 && (
          <li className="member-empty">No members yet</li>
        )}
        {members.map((m: { id: number; name: string; color: string }) => (
          <li key={m.id} className="member-row">
            <span className="member-dot" style={{ background: m.color }} />
            <span className="member-name">{m.name}</span>
            <button
              className="member-delete"
              title="Remove member"
              onClick={() => {
                if (confirm(`Remove ${m.name}? Their chores will become unassigned.`)) {
                  deleteMember.mutate(m.id);
                }
              }}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      <form className="add-member-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
        />
        <div className="color-picker">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className={`color-swatch${color === c ? ' selected' : ''}`}
              style={{ background: c }}
              onClick={() => setColor(c)}
              title={c}
            />
          ))}
        </div>
        <button type="submit" disabled={!name.trim() || createMember.isPending}>
          Add Member
        </button>
      </form>
    </aside>
  );
}
