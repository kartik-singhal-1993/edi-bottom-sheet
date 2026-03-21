export type Priority = 'High' | 'Medium' | 'Low';
export type RecurrenceType = 'none' | 'daily' | 'weekly';

export interface TeamMember {
  id: number;
  name: string;
  color: string;
}

export interface Chore {
  id: number;
  title: string;
  notes: string | null;
  priority: Priority;
  assignee_id: number | null;
  start_date: string;
  end_date: string | null;
  recurrence_type: RecurrenceType;
  recurrence_days: string | null; // JSON array string e.g. "[1,3]"
  created_at: string;
}

export interface ChoreWithAssignee extends Chore {
  assignee_name: string | null;
  assignee_color: string | null;
}

export interface ChoreOccurrence {
  chore_id: number;
  title: string;
  occurrence_date: string;
  priority: Priority;
  notes: string | null;
  assignee_id: number | null;
  assignee_name: string | null;
  assignee_color: string | null;
  done: boolean;
}

export interface ChoreCompletion {
  id: number;
  chore_id: number;
  occurrence_date: string;
  completed_at: string;
}
