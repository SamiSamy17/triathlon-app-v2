"use client";

import React, { createContext, useContext, ReactNode } from 'react';
import { TrainingSession, MainEvent, DailyJournal } from './types';
import { useLocalStorage } from '@/hooks/use-local-storage';

interface DataContextType {
  sessions: TrainingSession[];
  setSessions: (sessions: TrainingSession[] | ((prev: TrainingSession[]) => TrainingSession[])) => void;
  journals: DailyJournal[];
  setJournals: (journals: DailyJournal[] | ((prev: DailyJournal[]) => DailyJournal[])) => void;
  mainEvent: MainEvent | null;
  setMainEvent: (event: MainEvent | null) => void;
  isLoaded: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions, sessionsLoaded] = useLocalStorage<TrainingSession[]>('training-sessions-v2', []);
  const [journals, setJournals, journalsLoaded] = useLocalStorage<DailyJournal[]>('daily-journals', []);
  const [mainEvent, setMainEvent, eventLoaded] = useLocalStorage<MainEvent | null>('main-event-v2', null);

  const isLoaded = sessionsLoaded && journalsLoaded && eventLoaded;

  return (
    <DataContext.Provider value={{ sessions, setSessions, journals, setJournals, mainEvent, setMainEvent, isLoaded }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
