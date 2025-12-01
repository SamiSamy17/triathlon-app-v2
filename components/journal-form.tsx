"use client";

import { useState, useEffect } from 'react';
import { DailyJournal, MoodType, moodConfigs } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';

interface JournalFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (journal: DailyJournal) => void;
  journal?: DailyJournal;
  defaultDate?: string;
}

export function JournalForm({ open, onOpenChange, onSave, journal, defaultDate }: JournalFormProps) {
  const [date, setDate] = useState('');
  const [mood, setMood] = useState<MoodType | undefined>(undefined);
  const [fatigue, setFatigue] = useState<number | undefined>(undefined);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open) {
      if (journal) {
        setDate(journal.date);
        setMood(journal.mood);
        setFatigue(journal.fatigue);
        setNotes(journal.notes || '');
      } else {
        setDate(defaultDate || new Date().toISOString().split('T')[0]);
        setMood(undefined);
        setFatigue(undefined);
        setNotes('');
      }
    }
  }, [open, journal, defaultDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onSave({
      date,
      mood,
      fatigue,
      notes: notes || undefined,
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{journal ? 'Edit Journal Entry' : 'New Journal Entry'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Date</Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div>
            <Label className="text-sm font-medium mb-2 block">Mood</Label>
            <div className="grid grid-cols-4 gap-2">
              {(Object.keys(moodConfigs) as MoodType[]).map((moodType) => {
                const config = moodConfigs[moodType];
                return (
                  <button
                    key={moodType}
                    type="button"
                    onClick={() => setMood(moodType)}
                    className={`p-2 rounded-lg border-2 transition-all ${
                      mood === moodType
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-2xl mb-0.5">{config.emoji}</div>
                    <div className="text-xs font-medium">{config.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium mb-2 block">
              Fatigue Level {fatigue ? `(${fatigue}/10)` : ''}
            </Label>
            <div className="grid grid-cols-10 gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
                <button
                  key={level}
                  type="button"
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
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Fresh</span>
              <span>Exhausted</span>
            </div>
          </div>

          <div>
            <Label>Notes</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How are you feeling today? Any thoughts about training?"
              rows={4}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Save Journal Entry
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
