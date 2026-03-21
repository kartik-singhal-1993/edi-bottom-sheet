import { Router, Request, Response } from 'express';
import db from '../db';
import { ChoreWithAssignee, ChoreOccurrence } from '../types';
import { getOccurrencesInMonth } from '../lib/recurrence';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const year = parseInt(req.query.year as string, 10);
  const month = parseInt(req.query.month as string, 10);

  if (!year || !month || month < 1 || month > 12) {
    res.status(400).json({ error: 'Valid year and month (1-12) are required' });
    return;
  }

  // First and last day of the requested month
  const pad = (n: number) => String(n).padStart(2, '0');
  const monthStr = pad(month);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const windowStart = `${year}-${monthStr}-01`;
  const windowEnd = `${year}-${monthStr}-${pad(lastDay)}`;

  // Fetch all chores with assignee info
  const chores = db.prepare(`
    SELECT c.*, m.name AS assignee_name, m.color AS assignee_color
    FROM chores c
    LEFT JOIN team_members m ON c.assignee_id = m.id
  `).all() as ChoreWithAssignee[];

  // Fetch all completions in this month
  const completions = db.prepare(`
    SELECT chore_id, occurrence_date FROM chore_completions
    WHERE occurrence_date BETWEEN ? AND ?
  `).all(windowStart, windowEnd) as { chore_id: number; occurrence_date: string }[];

  const completionSet = new Set(
    completions.map((c) => `${c.chore_id}:${c.occurrence_date}`)
  );

  // Expand occurrences
  const occurrences: ChoreOccurrence[] = [];
  for (const chore of chores) {
    const dates = getOccurrencesInMonth(chore, year, month);
    for (const date of dates) {
      occurrences.push({
        chore_id: chore.id,
        title: chore.title,
        occurrence_date: date,
        priority: chore.priority,
        notes: chore.notes,
        assignee_id: chore.assignee_id,
        assignee_name: chore.assignee_name,
        assignee_color: chore.assignee_color,
        done: completionSet.has(`${chore.id}:${date}`),
      });
    }
  }

  occurrences.sort((a, b) => a.occurrence_date.localeCompare(b.occurrence_date));
  res.json(occurrences);
});

export default router;
