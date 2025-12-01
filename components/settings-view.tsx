"use client";

import { useState, useEffect } from 'react';
import { useData } from '@/lib/data-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MainEvent } from '@/lib/types';
import { Download, Upload, Save, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export function SettingsView() {
  const { mainEvent, setMainEvent, sessions, setSessions, journals, setJournals } = useData();
  const { toast } = useToast();
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [showClearDialog, setShowClearDialog] = useState(false);

  useEffect(() => {
    if (mainEvent) {
      setEventName(mainEvent.eventName);
      setEventDate(mainEvent.eventDate);
    }
  }, [mainEvent]);

  const handleSaveEvent = () => {
    if (!eventName || !eventDate) {
      toast({
        title: 'Error',
        description: 'Please fill in both event name and date',
        variant: 'destructive',
      });
      return;
    }

    const event: MainEvent = {
      eventName,
      eventDate,
    };

    setMainEvent(event);
    toast({
      title: 'Success',
      description: 'Main event saved successfully',
    });
  };

  const handleClearEvent = () => {
    setMainEvent(null);
    setEventName('');
    setEventDate('');
    toast({
      title: 'Success',
      description: 'Main event cleared',
    });
  };

  const handleExport = () => {
    const data = {
      sessions,
      journals,
      mainEvent,
      exportDate: new Date().toISOString(),
      version: 2
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tritrack-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Success',
      description: 'Data exported successfully',
    });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);

        if (data.sessions && Array.isArray(data.sessions)) {
          setSessions(data.sessions);
        }
        if (data.journals && Array.isArray(data.journals)) {
          setJournals(data.journals);
        }
        if (data.mainEvent) {
          setMainEvent(data.mainEvent);
        }

        toast({
          title: 'Success',
          description: 'Data imported successfully',
        });
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to import data. Please check the file format.',
          variant: 'destructive',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClearAllData = () => {
    setSessions([]);
    setJournals([]);
    setMainEvent(null);
    setEventName('');
    setEventDate('');
    setShowClearDialog(false);
    toast({
      title: 'Success',
      description: 'All data cleared',
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Main Event</CardTitle>
          <CardDescription>
            Set your target race to see a countdown on the dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Event Name</Label>
            <Input
              placeholder="e.g., Oravaman 2026"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
            />
          </div>
          <div>
            <Label>Event Date</Label>
            <Input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSaveEvent}>
              <Save className="w-4 h-4 mr-2" />
              Save Event
            </Button>
            {mainEvent && (
              <Button variant="outline" onClick={handleClearEvent}>
                Clear Event
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
          <CardDescription>
            Export or import your training data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="mb-2 block">Export Data</Label>
            <Button onClick={handleExport} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Download JSON
            </Button>
            <p className="text-sm text-gray-600 mt-2">
              Export all your sessions and event data as a JSON file
            </p>
          </div>

          <div className="pt-4 border-t">
            <Label className="mb-2 block">Import Data</Label>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => document.getElementById('import-file')?.click()}
                variant="outline"
              >
                <Upload className="w-4 h-4 mr-2" />
                Import JSON
              </Button>
              <input
                id="import-file"
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Import previously exported data. This will merge with existing data.
            </p>
          </div>

          <div className="pt-4 border-t">
            <Label className="mb-2 block text-red-600">Danger Zone</Label>
            <Button
              onClick={() => setShowClearDialog(true)}
              variant="destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All Data
            </Button>
            <p className="text-sm text-gray-600 mt-2">
              This will permanently delete all sessions and event data
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-gray-600">
            <p>TriTrack v2.0</p>
            <p>Total Sessions: {sessions.length}</p>
            <p>Total Journal Entries: {journals.length}</p>
            <p>
              Total Training Time:{' '}
              {Math.floor(sessions.reduce((sum, s) => sum + s.durationMinutes, 0) / 60)}h{' '}
              {sessions.reduce((sum, s) => sum + s.durationMinutes, 0) % 60}m
            </p>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear All Data</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete all training sessions and event data? This action
              cannot be undone. Consider exporting your data first.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleClearAllData}
              className="bg-red-600 hover:bg-red-700"
            >
              Clear All Data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
