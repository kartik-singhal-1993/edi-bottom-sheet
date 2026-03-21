import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  const { chore_id, occurrence_date } = req.body as {
    chore_id?: number;
    occurrence_date?: string;
  };

  if (!chore_id || !occurrence_date) {
    res.status(400).json({ error: 'chore_id and occurrence_date are required' });
    return;
  }

  const chore = db.prepare('SELECT id FROM chores WHERE id = ?').get(chore_id);
  if (!chore) {
    res.status(404).json({ error: 'Chore not found' });
    return;
  }

  try {
    db.prepare(
      'INSERT INTO chore_completions (chore_id, occurrence_date) VALUES (?, ?)'
    ).run(chore_id, occurrence_date);
    res.status(201).json({ chore_id, occurrence_date, done: true });
  } catch (err: unknown) {
    const error = err as { code?: string };
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      // Already marked done — idempotent, return success
      res.status(200).json({ chore_id, occurrence_date, done: true });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

router.delete('/:chore_id/:occurrence_date', (req: Request, res: Response) => {
  const { chore_id, occurrence_date } = req.params;
  db.prepare(
    'DELETE FROM chore_completions WHERE chore_id = ? AND occurrence_date = ?'
  ).run(chore_id, occurrence_date);
  res.status(204).send();
});

export default router;
