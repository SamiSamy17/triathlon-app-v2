"use client";

import { useState, useMemo } from 'react';
import { useData } from '@/lib/data-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Plus, Edit2, Trash2, BookOpen } from 'lucide-react';
import { sportConfigs, TrainingSession, moodConfigs, MoodType } from '@/lib/types';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { formatDuration, getSessionDistance } from '@/lib/session-utils';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface CalendarViewProps {
  onAddSession: (date?: string) => void;
  onEditSession: (session: TrainingSession) => void;
  onAddJournal: (date?: string) => void;
  onEditJournal: (journal: any) => void;
}

export function CalendarViewV2({ onAddSession, onEditSession, onAddJournal, onEditJournal }: CalendarViewProps) {
  const { sessions, setSessions, journals, setJournals } = useData();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [deleteSession, setDeleteSession] = useState<TrainingSession | null>(null);

  const { year, month } = useMemo(() => {
    return {
      year: currentDate.getFullYear(),
      month: currentDate.getMonth(),
    };
  }, [currentDate]);

  const daysInMonth = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDay = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }

    return days;
  }, [year, month]);

  const sessionsByDate = useMemo(() => {
    const map = new Map<string, TrainingSession[]>();
    sessions.forEach((session) => {
      const existing = map.get(session.date) || [];
      map.set(session.date, [...existing, session]);
    });
    return map;
  }, [sessions]);

  const journalsByDate = useMemo(() => {
    const map = new Map<string, any>();
    journals.forEach((journal) => {
      map.set(journal.date, journal);
    });
    return map;
  }, [journals]);

  const monthSummary = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const monthSessions = sessions.filter((s) => {
      const date = new Date(s.date);
      return date >= firstDay && date <= lastDay;
    });

    const totalTime = monthSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const totalCount = monthSessions.length;
    const totalDistance = monthSessions.reduce((sum, s) => sum + getSessionDistance(s), 0);

    const bySport = monthSessions.reduce((acc, s) => {
      if (!acc[s.sport]) {
        acc[s.sport] = { time: 0, distance: 0, count: 0 };
      }
      acc[s.sport].time += s.durationMinutes;
      acc[s.sport].distance += getSessionDistance(s);
      acc[s.sport].count += 1;
      return acc;
    }, {} as Record<string, { time: number; distance: number; count: number }>);

    const prevMonthFirstDay = new Date(year, month - 1, 1);
    const prevMonthLastDay = new Date(year, month, 0);
    const prevMonthSessions = sessions.filter((s) => {
      const date = new Date(s.date);
      return date >= prevMonthFirstDay && date <= prevMonthLastDay;
    });
    const prevMonthTime = prevMonthSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const prevMonthCount = prevMonthSessions.length;

    let timeChange = 0;
    let countChange = 0;
    if (prevMonthTime > 0) {
      timeChange = Math.round(((totalTime - prevMonthTime) / prevMonthTime) * 100);
    }
    if (prevMonthCount > 0) {
      countChange = Math.round(((totalCount - prevMonthCount) / prevMonthCount) * 100);
    }

    return { totalTime, totalCount, totalDistance, bySport, timeChange, countChange };
  }, [sessions, year, month]);

  const selectedDateSessions = useMemo(() => {
    if (!selectedDate) return [];
    return sessionsByDate.get(selectedDate) || [];
  }, [selectedDate, sessionsByDate]);

  const selectedDateJournal = useMemo(() => {
    if (!selectedDate) return null;
    return journalsByDate.get(selectedDate) || null;
  }, [selectedDate, journalsByDate]);

  const [journalNotes, setJournalNotes] = useState('');

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleDayClick = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
    const journal = journalsByDate.get(dateStr);
    setJournalNotes(journal?.notes || '');
  };

  const handleDelete = (session: TrainingSession) => {
    setSessions((prev) => prev.filter((s) => s.id !== session.id));
    setDeleteSession(null);
  };

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <>
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">
                {monthNames[month]} {year}
              </CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={previousMonth}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
                  Today
                </Button>
                <Button variant="outline" size="icon" onClick={nextMonth}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-7 gap-1">
              {dayNames.map((day) => (
                <div key={day} className="text-center font-medium text-xs text-gray-600 py-1">
                  {day}
                </div>
              ))}
              {daysInMonth.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="aspect-square" />;
                }

                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const daySessions = sessionsByDate.get(dateStr) || [];
                const dayJournal = journalsByDate.get(dateStr);
                const isToday = new Date().toISOString().split('T')[0] === dateStr;

                return (
                  <button
                    key={day}
                    onClick={() => handleDayClick(day)}
                    className={`aspect-square p-1 rounded-lg border transition-all hover:border-gray-400 relative ${
                      isToday ? 'border-blue-500 border-2' : 'border-gray-200'
                    } ${daySessions.length > 0 || dayJournal ? 'bg-gray-50' : ''}`}
                  >
                    <div className="absolute top-0.5 right-1 text-xs font-medium text-gray-600">{day}</div>
                    <div className="flex flex-col items-center justify-center h-full gap-0.5 pt-3">
                      <div className="flex flex-wrap gap-0.5 justify-center items-center max-w-full">
                        {daySessions.map((session, idx) => {
                          const config = sportConfigs[session.sport];
                          return (
                            <span
                              key={idx}
                              className="text-xs"
                              title={session.title}
                            >
                              {config.icon}
                            </span>
                          );
                        })}
                        {dayJournal && (
                          <span className="text-xs" title="Journal Entry">
                            🖋️
                          </span>
                        )}
                      </div>
                      {dayJournal && (
                        <div className="flex items-center gap-0.5 text-xs">
                          {dayJournal.mood && (
                            <span title={moodConfigs[dayJournal.mood as MoodType].label}>
                              {moodConfigs[dayJournal.mood as MoodType].emoji}
                            </span>
                          )}
                          {dayJournal.fatigue && (
                            <span className="text-gray-600" title={`Fatigue: ${dayJournal.fatigue}/10`}>
                              💤{dayJournal.fatigue}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Monthly Summary - {monthNames[month]}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600">Time</div>
                <div className="text-xl font-bold mt-0.5">{formatDuration(monthSummary.totalTime)}</div>
                {monthSummary.timeChange !== 0 && (
                  <div className={`text-xs mt-0.5 ${monthSummary.timeChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {monthSummary.timeChange > 0 ? '+' : ''}{monthSummary.timeChange}% vs last month
                  </div>
                )}
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600">Sessions</div>
                <div className="text-xl font-bold mt-0.5">{monthSummary.totalCount}</div>
                {monthSummary.countChange !== 0 && (
                  <div className={`text-xs mt-0.5 ${monthSummary.countChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {monthSummary.countChange > 0 ? '+' : ''}{monthSummary.countChange}%
                  </div>
                )}
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-600">Distance</div>
                <div className="text-xl font-bold mt-0.5">{monthSummary.totalDistance.toFixed(1)} km</div>
              </div>
            </div>

            <div className="space-y-2">
              {Object.entries(monthSummary.bySport).map(([sport, data]) => {
                const config = sportConfigs[sport as keyof typeof sportConfigs];
                return (
                  <div key={sport} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{config.icon}</span>
                      <span className="font-medium text-sm">{config.label}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-sm">{formatDuration(data.time)}</div>
                      <div className="text-xs text-gray-600">
                        {data.count} • {data.distance > 0 ? `${data.distance.toFixed(1)} km` : '—'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <Sheet open={selectedDate !== null} onOpenChange={() => setSelectedDate(null)}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {selectedDate &&
                new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
            </SheetTitle>
            <SheetDescription>
              {selectedDateSessions.length === 0 && !selectedDateJournal
                ? 'No activity on this day'
                : `${selectedDateSessions.length} session${selectedDateSessions.length !== 1 ? 's' : ''}${selectedDateJournal ? ' • 1 journal entry' : ''}`}
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-4">
            <div className="flex gap-2">
              <Button onClick={() => onAddSession(selectedDate || undefined)} className="flex-1" variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Add Session
              </Button>
              <Button onClick={() => onAddJournal(selectedDate || undefined)} className="flex-1">
                <Plus className="w-4 h-4 mr-2" />
                Add Journal
              </Button>
            </div>

            {selectedDateJournal && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🖋️</span>
                      <div>
                        <div className="font-semibold">Journal Entry</div>
                        {selectedDateJournal.mood && (
                          <div className="text-sm text-gray-500">
                            {moodConfigs[selectedDateJournal.mood as MoodType].emoji} {moodConfigs[selectedDateJournal.mood as MoodType].label}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          onEditJournal(selectedDateJournal);
                          setSelectedDate(null);
                        }}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setJournals((prev) => prev.filter((j) => j.date !== selectedDateJournal.date));
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-1 text-sm">
                    {selectedDateJournal.fatigue && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Fatigue:</span>
                        <span className="font-medium">{selectedDateJournal.fatigue}/10</span>
                      </div>
                    )}
                    {selectedDateJournal.notes && (
                      <div className="mt-2 pt-2 border-t">
                        <div className="text-gray-600">Notes:</div>
                        <div className="text-gray-800">{selectedDateJournal.notes}</div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {selectedDateSessions.map((session) => {
              const config = sportConfigs[session.sport];
              return (
                <Card key={session.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{config.icon}</span>
                        <div>
                          <div className="font-semibold">{session.title}</div>
                          <div className="text-sm text-gray-500">{session.time}</div>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            onEditSession(session);
                            setSelectedDate(null);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteSession(session)}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Duration:</span>
                        <span className="font-medium">{formatDuration(session.durationMinutes)}</span>
                      </div>
                      {getSessionDistance(session) > 0 && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Distance:</span>
                          <span className="font-medium">{getSessionDistance(session).toFixed(1)} km</span>
                        </div>
                      )}
                      {session.rpe && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">RPE:</span>
                          <span className="font-medium">{session.rpe}/10</span>
                        </div>
                      )}
                      {session.notes && (
                        <div className="mt-2 pt-2 border-t">
                          <div className="text-gray-600">Notes:</div>
                          <div className="text-gray-800">{session.notes}</div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {selectedDateJournal && (
              <Card className="border-2 border-blue-100">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    Journal Entry
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {selectedDateJournal.mood && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Mood:</span>
                      <span className="text-lg">{moodConfigs[selectedDateJournal.mood as MoodType].emoji}</span>
                      <span className="text-sm">{moodConfigs[selectedDateJournal.mood as MoodType].label}</span>
                    </div>
                  )}
                  {selectedDateJournal.fatigue && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Fatigue:</span>
                      <span className="font-medium">{selectedDateJournal.fatigue}/10</span>
                    </div>
                  )}
                  {selectedDateJournal.notes && (
                    <div>
                      <Label className="text-sm text-gray-600">Notes:</Label>
                      <div className="mt-1 text-sm text-gray-800">{selectedDateJournal.notes}</div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={deleteSession !== null} onOpenChange={() => setDeleteSession(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Session</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteSession?.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteSession && handleDelete(deleteSession)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
