import { Router, Request, Response } from 'express';
import db from '../db';
import { Chore } from '../types';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const chores = db.prepare(`
    SELECT c.*, m.name AS assignee_name, m.color AS assignee_color
    FROM chores c
    LEFT JOIN team_members m ON c.assignee_id = m.id
    ORDER BY c.start_date, c.title
  `).all();
  res.json(chores);
});

router.post('/', (req: Request, res: Response) => {
  const {
    title, notes, priority, assignee_id,
    start_date, end_date, recurrence_type, recurrence_days,
  } = req.body as Partial<Chore>;

  if (!title?.trim()) {
    res.status(400).json({ error: 'title is required' });
    return;
  }
  if (!start_date) {
    res.status(400).json({ error: 'start_date is required' });
    return;
  }

  const result = db.prepare(`
    INSERT INTO chores (title, notes, priority, assignee_id, start_date, end_date, recurrence_type, recurrence_days)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    title.trim(),
    notes ?? null,
    priority ?? 'Medium',
    assignee_id ?? null,
    start_date,
    end_date ?? null,
    recurrence_type ?? 'none',
    recurrence_days ?? null,
  );

  const chore = db.prepare('SELECT * FROM chores WHERE id = ?').get(result.lastInsertRowid) as Chore;
  res.status(201).json(chore);
});

router.put('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM chores WHERE id = ?').get(id) as Chore | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Chore not found' });
    return;
  }

  const {
    title, notes, priority, assignee_id,
    start_date, end_date, recurrence_type, recurrence_days,
  } = req.body as Partial<Chore>;

  db.prepare(`
    UPDATE chores SET
      title = ?, notes = ?, priority = ?, assignee_id = ?,
      start_date = ?, end_date = ?, recurrence_type = ?, recurrence_days = ?
    WHERE id = ?
  `).run(
    title?.trim() ?? existing.title,
    notes !== undefined ? notes : existing.notes,
    priority ?? existing.priority,
    assignee_id !== undefined ? assignee_id : existing.assignee_id,
    start_date ?? existing.start_date,
    end_date !== undefined ? end_date : existing.end_date,
    recurrence_type ?? existing.recurrence_type,
    recurrence_days !== undefined ? recurrence_days : existing.recurrence_days,
    id,
  );

  const updated = db.prepare('SELECT * FROM chores WHERE id = ?').get(id) as Chore;
  res.json(updated);
});

router.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM chores WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Chore not found' });
    return;
  }
  db.prepare('DELETE FROM chores WHERE id = ?').run(id);
  res.status(204).send();
});

export default router;
