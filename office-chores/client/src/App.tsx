import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MembersPanel from './components/MembersPanel/MembersPanel';
import CalendarView from './components/CalendarView/CalendarView';
import ChoreModal from './components/ChoreModal/ChoreModal';
import type { Chore, ChoreOccurrence } from './types';
import { useChores } from './hooks/useChores';
import './App.css';

const queryClient = new QueryClient();

function AppInner() {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingChore, setEditingChore] = useState<Chore | null>(null);
  const [defaultDate, setDefaultDate] = useState<string | undefined>();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const { data: chores = [] } = useChores();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  const openAddChore = (date?: string) => {
    setEditingChore(null);
    setDefaultDate(date);
    setModalOpen(true);
  };

  const openEditChore = (occ: ChoreOccurrence) => {
    const chore = chores.find((c: Chore) => c.id === occ.chore_id) ?? null;
    setEditingChore(chore);
    setDefaultDate(undefined);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingChore(null);
  };

  const monthLabel = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="app">
      <header className="app-header">
        <button
          className="sidebar-toggle"
          onClick={() => setSidebarOpen((v) => !v)}
          title="Toggle team panel"
        >
          ☰
        </button>
        <h1 className="app-title">Office Chores</h1>
        <span className="month-label">{monthLabel}</span>
        <button className="btn-primary add-chore-btn" onClick={() => openAddChore()}>
          + Add Chore
        </button>
      </header>

      <div className="app-body">
        {sidebarOpen && <MembersPanel />}
        <main className="main-content">
          <CalendarView
            year={year}
            month={month}
            currentDate={currentDate}
            onNavigate={setCurrentDate}
            onEditChore={openEditChore}
            onAddChore={openAddChore}
          />
        </main>
      </div>

      {modalOpen && (
        <ChoreModal
          chore={editingChore}
          defaultDate={defaultDate}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
    </QueryClientProvider>
  );
}
