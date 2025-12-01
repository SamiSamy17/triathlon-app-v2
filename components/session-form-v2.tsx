"use client";

import { useState, useEffect } from 'react';
import { TrainingSession, SportType, sportConfigs } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface SessionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (session: TrainingSession) => void;
  session?: TrainingSession;
  defaultDate?: string;
  defaultSport?: SportType;
}

const titleSuggestions: Record<SportType, string[]> = {
  swim: ['Pool Session', 'Open Water Swim', 'Intervals', 'Endurance Swim'],
  bike: ['Z2 Ride', 'Intervals', 'Long Ride', 'Recovery Ride'],
  run: ['Easy Run', 'Intervals', 'Long Run', 'Tempo Run'],
  strength: ['Full Body', 'Upper Body', 'Lower Body', 'Core Work'],
  mobility: ['Yoga', 'Stretching', 'Foam Rolling', 'Mobility Work'],
  hockey: ['Game', 'Practice', 'Public Skate', 'Stick & Puck']
};

function formatPaceInput(value: string): string {
  const cleaned = value.replace(/[^\d]/g, '');

  if (cleaned.length === 0) return '';
  if (cleaned.length === 1) return cleaned;
  if (cleaned.length === 2) return cleaned;
  if (cleaned.length === 3) return `${cleaned[0]}:${cleaned.slice(1)}`;
  if (cleaned.length === 4) return `${cleaned.slice(0, 2)}:${cleaned.slice(2)}`;

  return `${cleaned.slice(0, 2)}:${cleaned.slice(2, 4)}`;
}

function handlePaceChange(value: string, setter: (val: string) => void) {
  const formatted = formatPaceInput(value);
  setter(formatted);
}

function handleDecimalInput(value: string, setter: (val: string) => void) {
  const normalized = value.replace(',', '.');
  setter(normalized);
}

export function SessionFormV2({ open, onOpenChange, onSave, session, defaultDate, defaultSport }: SessionFormProps) {
  console.log('SessionFormV2 render - defaultSport:', defaultSport, 'open:', open);
  const [sport, setSport] = useState<SportType>('run');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [title, setTitle] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [rpe, setRpe] = useState([5]);
  const [notes, setNotes] = useState('');

  const [swimDistanceMeters, setSwimDistanceMeters] = useState('');
  const [swimPacePer100m, setSwimPacePer100m] = useState('');
  const [swimAvgHr, setSwimAvgHr] = useState('');
  const [swimMaxHr, setSwimMaxHr] = useState('');
  const [swimType, setSwimType] = useState<'pool' | 'open_water'>('pool');

  const [bikeDistanceKm, setBikeDistanceKm] = useState('');
  const [bikeAvgSpeedKph, setBikeAvgSpeedKph] = useState('');
  const [bikeAvgPower, setBikeAvgPower] = useState('');
  const [bikeAvgHr, setBikeAvgHr] = useState('');
  const [bikeMaxHr, setBikeMaxHr] = useState('');
  const [bikeIndoor, setBikeIndoor] = useState(false);

  const [runDistanceKm, setRunDistanceKm] = useState('');
  const [runPacePerKm, setRunPacePerKm] = useState('');
  const [runAvgHr, setRunAvgHr] = useState('');
  const [runMaxHr, setRunMaxHr] = useState('');
  const [runSurface, setRunSurface] = useState<'road' | 'trail' | 'track'>('road');

  const [strengthFocus, setStrengthFocus] = useState<'legs' | 'upper' | 'full_body' | 'core'>('full_body');
  const [strengthSetsApprox, setStrengthSetsApprox] = useState('');

  const [mobilityFocus, setMobilityFocus] = useState<'full_body' | 'hips' | 'hamstrings' | 'shoulders'>('full_body');

  const [hockeyType, setHockeyType] = useState<'game' | 'training' | 'public_skate'>('training');
  const [hockeyPosition, setHockeyPosition] = useState<'forward' | 'defense' | 'goalie' | 'other'>('forward');
  const [hockeyIceTimeMinutes, setHockeyIceTimeMinutes] = useState('');

  useEffect(() => {
    if (open) {
      if (session) {
        loadSessionData(session);
      } else {
        const now = new Date();
        console.log('Resetting form with defaultSport:', defaultSport);
        setSport(defaultSport || 'run');
        setDate(defaultDate || now.toISOString().split('T')[0]);
        setTime(now.toTimeString().slice(0, 5));
        setTitle('');
        setDurationMinutes('60');
        setRpe([5]);
        setNotes('');

        setSwimDistanceMeters('');
        setSwimPacePer100m('');
        setSwimAvgHr('');
        setSwimMaxHr('');
        setSwimType('pool');

        setBikeDistanceKm('');
        setBikeAvgSpeedKph('');
        setBikeAvgPower('');
        setBikeAvgHr('');
        setBikeMaxHr('');
        setBikeIndoor(false);

        setRunDistanceKm('');
        setRunPacePerKm('');
        setRunAvgHr('');
        setRunMaxHr('');
        setRunSurface('road');

        setStrengthFocus('full_body');
        setStrengthSetsApprox('');

        setMobilityFocus('full_body');

        setHockeyType('training');
        setHockeyPosition('forward');
        setHockeyIceTimeMinutes('');
      }
    }
  }, [open, session, defaultDate, defaultSport]);

  const loadSessionData = (s: TrainingSession) => {
    setSport(s.sport);
    setDate(s.date);
    setTime(s.time);
    setTitle(s.title);
    setDurationMinutes(s.durationMinutes.toString());
    setRpe([s.rpe || 5]);
    setNotes(s.notes || '');

    setSwimDistanceMeters(s.swimDistanceMeters?.toString() || '');
    setSwimPacePer100m(s.swimPacePer100m || '');
    setSwimAvgHr(s.swimAvgHr?.toString() || '');
    setSwimMaxHr(s.swimMaxHr?.toString() || '');
    setSwimType(s.swimType || 'pool');

    setBikeDistanceKm(s.bikeDistanceKm?.toString() || '');
    setBikeAvgSpeedKph(s.bikeAvgSpeedKph?.toString() || '');
    setBikeAvgPower(s.bikeAvgPower?.toString() || '');
    setBikeAvgHr(s.bikeAvgHr?.toString() || '');
    setBikeMaxHr(s.bikeMaxHr?.toString() || '');
    setBikeIndoor(s.bikeIndoor || false);

    setRunDistanceKm(s.runDistanceKm?.toString() || '');
    setRunPacePerKm(s.runPacePerKm || '');
    setRunAvgHr(s.runAvgHr?.toString() || '');
    setRunMaxHr(s.runMaxHr?.toString() || '');
    setRunSurface(s.runSurface || 'road');

    setStrengthFocus(s.strengthFocus || 'full_body');
    setStrengthSetsApprox(s.strengthSetsApprox?.toString() || '');

    setMobilityFocus(s.mobilityFocus || 'full_body');

    setHockeyType(s.hockeyType || 'training');
    setHockeyPosition(s.hockeyPosition || 'forward');
    setHockeyIceTimeMinutes(s.hockeyIceTimeMinutes?.toString() || '');
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const baseSession: TrainingSession = {
      id: session?.id || `${Date.now()}-${Math.random()}`,
      date,
      time,
      sport,
      title,
      durationMinutes: parseInt(durationMinutes),
      rpe: rpe[0],
      notes: notes || undefined,
      createdAt: session?.createdAt || new Date().toISOString()
    };

    if (sport === 'swim') {
      Object.assign(baseSession, {
        swimDistanceMeters: swimDistanceMeters ? parseInt(swimDistanceMeters) : undefined,
        swimPacePer100m: swimPacePer100m || undefined,
        swimAvgHr: swimAvgHr ? parseInt(swimAvgHr) : undefined,
        swimMaxHr: swimMaxHr ? parseInt(swimMaxHr) : undefined,
        swimType
      });
    } else if (sport === 'bike') {
      Object.assign(baseSession, {
        bikeDistanceKm: bikeDistanceKm ? parseFloat(bikeDistanceKm) : undefined,
        bikeAvgSpeedKph: bikeAvgSpeedKph ? parseFloat(bikeAvgSpeedKph) : undefined,
        bikeAvgPower: bikeAvgPower ? parseInt(bikeAvgPower) : undefined,
        bikeAvgHr: bikeAvgHr ? parseInt(bikeAvgHr) : undefined,
        bikeMaxHr: bikeMaxHr ? parseInt(bikeMaxHr) : undefined,
        bikeIndoor
      });
    } else if (sport === 'run') {
      Object.assign(baseSession, {
        runDistanceKm: runDistanceKm ? parseFloat(runDistanceKm) : undefined,
        runPacePerKm: runPacePerKm || undefined,
        runAvgHr: runAvgHr ? parseInt(runAvgHr) : undefined,
        runMaxHr: runMaxHr ? parseInt(runMaxHr) : undefined,
        runSurface
      });
    } else if (sport === 'strength') {
      Object.assign(baseSession, {
        strengthFocus,
        strengthSetsApprox: strengthSetsApprox ? parseInt(strengthSetsApprox) : undefined
      });
    } else if (sport === 'mobility') {
      Object.assign(baseSession, {
        mobilityFocus
      });
    } else if (sport === 'hockey') {
      Object.assign(baseSession, {
        hockeyType,
        hockeyPosition,
        hockeyIceTimeMinutes: hockeyIceTimeMinutes ? parseInt(hockeyIceTimeMinutes) : undefined
      });
    }

    onSave(baseSession);
    onOpenChange(false);
  };

  const sports: SportType[] = ['swim', 'bike', 'run', 'strength', 'mobility', 'hockey'];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{session ? 'Edit Session' : 'Add Training Session'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4 pb-4 border-b">
            <h3 className="font-semibold">Basic Info</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Date</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>
              <div>
                <Label>Time</Label>
                <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
              </div>
            </div>

            <div>
              <Label>Sport</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {sports.map((s) => {
                  const config = sportConfigs[s];
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSport(s)}
                      className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                        sport === s
                          ? `${config.bgColor} border-current ${config.color}`
                          : 'bg-white border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-2xl">{config.icon}</span>
                      <span className="font-medium text-sm">{config.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label>Title</Label>
              <Input
                placeholder={titleSuggestions[sport][0]}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <div className="flex gap-2 mt-2 flex-wrap">
                {titleSuggestions[sport].slice(0, 4).map((suggestion) => (
                  <Button
                    key={suggestion}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setTitle(suggestion)}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {sport === 'swim' && (
            <div className="space-y-4 pb-4 border-b">
              <h3 className="font-semibold text-blue-600">🏊 Swim Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Duration (minutes)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label>Distance (meters)</Label>
                  <Input
                    type="number"
                    value={swimDistanceMeters}
                    onChange={(e) => setSwimDistanceMeters(e.target.value)}
                    placeholder="e.g., 2000"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Pace per 100m</Label>
                  <Input
                    value={swimPacePer100m}
                    onChange={(e) => handlePaceChange(e.target.value, setSwimPacePer100m)}
                    placeholder="e.g., 2:05"
                    maxLength={5}
                  />
                </div>
                <div>
                  <Label>Type</Label>
                  <Select value={swimType} onValueChange={(v: any) => setSwimType(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pool">Pool</SelectItem>
                      <SelectItem value="open_water">Open Water</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Avg HR (bpm)</Label>
                  <Input
                    type="number"
                    value={swimAvgHr}
                    onChange={(e) => setSwimAvgHr(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <Label>Max HR (bpm)</Label>
                  <Input
                    type="number"
                    value={swimMaxHr}
                    onChange={(e) => setSwimMaxHr(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>
            </div>
          )}

          {sport === 'bike' && (
            <div className="space-y-4 pb-4 border-b">
              <h3 className="font-semibold text-green-600">🚴 Bike Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Duration (minutes)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label>Distance (km)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={bikeDistanceKm}
                    onChange={(e) => handleDecimalInput(e.target.value, setBikeDistanceKm)}
                    placeholder="e.g., 50"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Avg Speed (km/h)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={bikeAvgSpeedKph}
                    onChange={(e) => handleDecimalInput(e.target.value, setBikeAvgSpeedKph)}
                    placeholder="e.g., 30"
                  />
                </div>
                <div>
                  <Label>Avg Power (watts)</Label>
                  <Input
                    type="number"
                    value={bikeAvgPower}
                    onChange={(e) => setBikeAvgPower(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Avg HR (bpm)</Label>
                  <Input
                    type="number"
                    value={bikeAvgHr}
                    onChange={(e) => setBikeAvgHr(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <Label>Max HR (bpm)</Label>
                  <Input
                    type="number"
                    value={bikeMaxHr}
                    onChange={(e) => setBikeMaxHr(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="indoor"
                  checked={bikeIndoor}
                  onCheckedChange={(checked) => setBikeIndoor(checked === true)}
                />
                <label
                  htmlFor="indoor"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Indoor/Trainer ride
                </label>
              </div>
            </div>
          )}

          {sport === 'run' && (
            <div className="space-y-4 pb-4 border-b">
              <h3 className="font-semibold text-orange-600">🏃 Run Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Duration (minutes)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label>Distance (km)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={runDistanceKm}
                    onChange={(e) => handleDecimalInput(e.target.value, setRunDistanceKm)}
                    placeholder="e.g., 10"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Pace per km</Label>
                  <Input
                    value={runPacePerKm}
                    onChange={(e) => handlePaceChange(e.target.value, setRunPacePerKm)}
                    placeholder="e.g., 5:10"
                    maxLength={5}
                  />
                </div>
                <div>
                  <Label>Surface</Label>
                  <Select value={runSurface} onValueChange={(v: any) => setRunSurface(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="road">Road</SelectItem>
                      <SelectItem value="trail">Trail</SelectItem>
                      <SelectItem value="track">Track</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Avg HR (bpm)</Label>
                  <Input
                    type="number"
                    value={runAvgHr}
                    onChange={(e) => setRunAvgHr(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <Label>Max HR (bpm)</Label>
                  <Input
                    type="number"
                    value={runMaxHr}
                    onChange={(e) => setRunMaxHr(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>
            </div>
          )}

          {sport === 'strength' && (
            <div className="space-y-4 pb-4 border-b">
              <h3 className="font-semibold text-red-600">💪 Strength Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Duration (minutes)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label>Approx Sets</Label>
                  <Input
                    type="number"
                    value={strengthSetsApprox}
                    onChange={(e) => setStrengthSetsApprox(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div>
                <Label>Focus Area</Label>
                <Select value={strengthFocus} onValueChange={(v: any) => setStrengthFocus(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="legs">Legs</SelectItem>
                    <SelectItem value="upper">Upper Body</SelectItem>
                    <SelectItem value="full_body">Full Body</SelectItem>
                    <SelectItem value="core">Core</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {sport === 'mobility' && (
            <div className="space-y-4 pb-4 border-b">
              <h3 className="font-semibold text-purple-600">🧘 Mobility Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Duration (minutes)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label>Focus Area</Label>
                  <Select value={mobilityFocus} onValueChange={(v: any) => setMobilityFocus(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full_body">Full Body</SelectItem>
                      <SelectItem value="hips">Hips</SelectItem>
                      <SelectItem value="hamstrings">Hamstrings</SelectItem>
                      <SelectItem value="shoulders">Shoulders</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {sport === 'hockey' && (
            <div className="space-y-4 pb-4 border-b">
              <h3 className="font-semibold text-cyan-600">🏒 Hockey Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Duration (minutes)</Label>
                  <Input
                    type="number"
                    min="1"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label>Ice Time (minutes)</Label>
                  <Input
                    type="number"
                    value={hockeyIceTimeMinutes}
                    onChange={(e) => setHockeyIceTimeMinutes(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Type</Label>
                  <Select value={hockeyType} onValueChange={(v: any) => setHockeyType(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="game">Game</SelectItem>
                      <SelectItem value="training">Training</SelectItem>
                      <SelectItem value="public_skate">Public Skate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Position</Label>
                  <Select value={hockeyPosition} onValueChange={(v: any) => setHockeyPosition(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="forward">Forward</SelectItem>
                      <SelectItem value="defense">Defense</SelectItem>
                      <SelectItem value="goalie">Goalie</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="font-semibold">General</h3>

            <div>
              <Label>RPE (Rating of Perceived Effort): {rpe[0]}/10</Label>
              <Slider
                value={rpe}
                onValueChange={setRpe}
                min={1}
                max={10}
                step={1}
                className="mt-2"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>1 - Easy</span>
                <span>10 - Max</span>
              </div>
            </div>

            <div>
              <Label>Notes</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes..."
                rows={3}
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {session ? 'Update' : 'Save'} Session
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
