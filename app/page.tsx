"use client";

import { useState } from 'react';
import { DashboardV2 } from '@/components/dashboard-v2';
import { CalendarViewV2 } from '@/components/calendar-view-v2';
import { StatsViewV2 } from '@/components/stats-view-v2';
import { SettingsView } from '@/components/settings-view';
import { SessionFormV2 } from '@/components/session-form-v2';
import { EventForm } from '@/components/event-form';
import { JournalForm } from '@/components/journal-form';
import { useData } from '@/lib/data-context';
import { TrainingSession, DailyJournal, SportType } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Activity, Calendar, BarChart3, Settings } from 'lucide-react';

export default function Home() {
  const { sessions, setSessions, journals, setJournals } = useData();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sessionFormOpen, setSessionFormOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<TrainingSession | undefined>(undefined);
  const [defaultDate, setDefaultDate] = useState<string | undefined>(undefined);
  const [defaultSport, setDefaultSport] = useState<SportType | undefined>(undefined);
  const [eventFormOpen, setEventFormOpen] = useState(false);
  const [journalFormOpen, setJournalFormOpen] = useState(false);
  const [editingJournal, setEditingJournal] = useState<DailyJournal | undefined>(undefined);

  const handleAddSession = (dateOrSport?: string | SportType) => {
    console.log('handleAddSession called with:', dateOrSport);
    setEditingSession(undefined);
    if (dateOrSport && ['swim', 'bike', 'run', 'strength', 'mobility', 'hockey'].includes(dateOrSport as string)) {
      console.log('Setting defaultSport to:', dateOrSport);
      setDefaultSport(dateOrSport as SportType);
      setDefaultDate(undefined);
    } else {
      console.log('Setting defaultDate to:', dateOrSport);
      setDefaultDate(dateOrSport as string | undefined);
      setDefaultSport(undefined);
    }
    setSessionFormOpen(true);
  };

  const handleSessionFormChange = (open: boolean) => {
    setSessionFormOpen(open);
    if (!open) {
      setDefaultSport(undefined);
      setDefaultDate(undefined);
    }
  };

  const handleEditSession = (session: TrainingSession) => {
    setEditingSession(session);
    setDefaultDate(undefined);
    setDefaultSport(undefined);
    setSessionFormOpen(true);
  };

  const handleSaveSession = (session: TrainingSession) => {
    if (editingSession) {
      setSessions((prev) => prev.map((s) => (s.id === session.id ? session : s)));
    } else {
      setSessions((prev) => [...prev, session]);
    }
  };

  const handleSetEvent = () => {
    setEventFormOpen(true);
  };

  const handleAddJournal = (date?: string) => {
    setDefaultDate(date);
    setEditingJournal(undefined);
    setJournalFormOpen(true);
  };

  const handleEditJournal = (journal: DailyJournal) => {
    setEditingJournal(journal);
    setDefaultDate(undefined);
    setJournalFormOpen(true);
  };

  const handleSaveJournal = (journal: DailyJournal) => {
    setJournals((prev) => {
      const filtered = prev.filter((j) => j.date !== journal.date);
      return [...filtered, journal];
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">TriTrack</h1>
              <p className="text-xs text-gray-600">Triathlon Training Tracker</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4 max-w-xl mx-auto h-9">
            <TabsTrigger value="dashboard" className="flex items-center gap-1 text-xs">
              <Activity className="w-3 h-3" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="calendar" className="flex items-center gap-1 text-xs">
              <Calendar className="w-3 h-3" />
              <span className="hidden sm:inline">Calendar</span>
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-1 text-xs">
              <BarChart3 className="w-3 h-3" />
              <span className="hidden sm:inline">Stats</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-1 text-xs">
              <Settings className="w-3 h-3" />
              <span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <DashboardV2 onAddSession={() => handleAddSession()} onSetEvent={handleSetEvent} onEditSession={handleEditSession} onAddJournal={() => handleAddJournal()} />
          </TabsContent>

          <TabsContent value="calendar">
            <CalendarViewV2 onAddSession={handleAddSession} onEditSession={handleEditSession} onAddJournal={handleAddJournal} onEditJournal={handleEditJournal} />
          </TabsContent>

          <TabsContent value="stats">
            <StatsViewV2 />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsView />
          </TabsContent>
        </Tabs>
      </main>

      <SessionFormV2
        key={`${defaultSport}-${defaultDate}-${editingSession?.id || 'new'}`}
        open={sessionFormOpen}
        onOpenChange={handleSessionFormChange}
        onSave={handleSaveSession}
        session={editingSession}
        defaultDate={defaultDate}
        defaultSport={defaultSport}
      />

      <JournalForm
        open={journalFormOpen}
        onOpenChange={setJournalFormOpen}
        onSave={handleSaveJournal}
        journal={editingJournal}
        defaultDate={defaultDate}
      />

      <EventForm open={eventFormOpen} onOpenChange={setEventFormOpen} />
    </div>
  );
}
