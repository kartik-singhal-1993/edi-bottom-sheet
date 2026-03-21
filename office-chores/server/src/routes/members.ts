import { Router, Request, Response } from 'express';
import db from '../db';
import { TeamMember } from '../types';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const members = db.prepare('SELECT * FROM team_members ORDER BY name').all() as TeamMember[];
  res.json(members);
});

router.post('/', (req: Request, res: Response) => {
  const { name, color } = req.body as { name?: string; color?: string };
  if (!name?.trim()) {
    res.status(400).json({ error: 'name is required' });
    return;
  }
  try {
    const result = db
      .prepare('INSERT INTO team_members (name, color) VALUES (?, ?)')
      .run(name.trim(), color || '#4A90D9');
    const member = db
      .prepare('SELECT * FROM team_members WHERE id = ?')
      .get(result.lastInsertRowid) as TeamMember;
    res.status(201).json(member);
  } catch (err: unknown) {
    const error = err as { code?: string };
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(409).json({ error: 'A member with that name already exists' });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

router.put('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, color } = req.body as { name?: string; color?: string };

  const existing = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id) as TeamMember | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Member not found' });
    return;
  }

  const newName = name?.trim() ?? existing.name;
  const newColor = color ?? existing.color;

  db.prepare('UPDATE team_members SET name = ?, color = ? WHERE id = ?').run(newName, newColor, id);
  const updated = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id) as TeamMember;
  res.json(updated);
});

router.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Member not found' });
    return;
  }
  db.prepare('DELETE FROM team_members WHERE id = ?').run(id);
  res.status(204).send();
});

export default router;
