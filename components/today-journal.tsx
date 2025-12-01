"use client";

import { useState, useEffect } from 'react';
import { useData } from '@/lib/data-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { MoodType, moodConfigs } from '@/lib/types';
import { Check } from 'lucide-react';

export function TodayJournal() {
  const { journals, setJournals } = useData();
  const today = new Date().toISOString().split('T')[0];

  const [mood, setMood] = useState<MoodType | undefined>(undefined);
  const [fatigue, setFatigue] = useState<number | undefined>(undefined);
  const [notes, setNotes] = useState('');
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    const todayJournal = journals.find(j => j.date === today);
    if (todayJournal) {
      setMood(todayJournal.mood);
      setFatigue(todayJournal.fatigue);
      setNotes(todayJournal.notes || '');
    }
  }, [journals, today]);

  const saveJournal = () => {
    setJournals(prev => {
      const filtered = prev.filter(j => j.date !== today);
      return [...filtered, {
        date: today,
        mood,
        fatigue,
        notes: notes || undefined
      }];
    });
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (mood || fatigue || notes) {
        saveJournal();
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [mood, fatigue, notes]);

  const weekday = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">Today – {weekday}</CardTitle>
            <CardDescription className="text-xs">{dateStr}</CardDescription>
          </div>
          {showSaved && (
            <div className="flex items-center gap-0.5 text-xs text-green-600">
              <Check className="w-3 h-3" />
              Saved
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div>
          <Label className="text-xs font-medium text-gray-600 mb-1 block">Mood</Label>
          <div className="grid grid-cols-4 gap-1.5">
            {(Object.keys(moodConfigs) as MoodType[]).map((moodType) => {
              const config = moodConfigs[moodType];
              return (
                <button
                  key={moodType}
                  onClick={() => setMood(moodType)}
                  className={`p-1.5 rounded border transition-all ${
                    mood === moodType
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-xl">{config.emoji}</div>
                  <div className="text-xs font-medium mt-0.5">{config.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <Label className="text-xs font-medium text-gray-600 mb-1 block">
            Fatigue {fatigue ? `(${fatigue}/10)` : ''}
          </Label>
          <div className="grid grid-cols-10 gap-0.5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
              <button
                key={level}
                onClick={() => setFatigue(level)}
                className={`aspect-square rounded text-xs font-medium transition-all ${
                  fatigue && level <= fatigue
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-0.5">
            <span>Fresh</span>
            <span>Exhausted</span>
          </div>
        </div>

        <div>
          <Label className="text-xs font-medium text-gray-600 mb-1 block">Notes</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How did training feel today?"
            rows={2}
            className="text-sm"
          />
        </div>
      </CardContent>
    </Card>
  );
}
