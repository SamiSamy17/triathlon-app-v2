"use client";

import { useState, useEffect } from 'react';
import { useData } from '@/lib/data-context';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MainEvent } from '@/lib/types';

interface EventFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EventForm({ open, onOpenChange }: EventFormProps) {
  const { mainEvent, setMainEvent } = useData();
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');

  useEffect(() => {
    if (open && mainEvent) {
      setEventName(mainEvent.eventName);
      setEventDate(mainEvent.eventDate);
    } else if (open) {
      setEventName('');
      setEventDate('');
    }
  }, [open, mainEvent]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const event: MainEvent = {
      eventName,
      eventDate,
    };

    setMainEvent(event);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mainEvent ? 'Edit' : 'Set'} Main Event</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Event Name</Label>
            <Input
              placeholder="e.g., Oravaman 2026"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              required
            />
          </div>
          <div>
            <Label>Event Date</Label>
            <Input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              required
            />
          </div>
          <div className="flex gap-2 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Event</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
