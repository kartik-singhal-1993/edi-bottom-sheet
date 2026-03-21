import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../api';

export function useCalendar(year: number, month: number) {
  return useQuery({
    queryKey: ['calendar', year, month],
    queryFn: () => api.getCalendar(year, month),
  });
}

export function useToggleCompletion(year: number, month: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ chore_id, occurrence_date, done }: {
      chore_id: number;
      occurrence_date: string;
      done: boolean;
    }): Promise<void> => {
      if (done) {
        await api.markDone(chore_id, occurrence_date);
      } else {
        await api.markUndone(chore_id, occurrence_date);
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['calendar', year, month] }),
  });
}
