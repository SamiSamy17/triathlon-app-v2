export type SportType = 'swim' | 'bike' | 'run' | 'strength' | 'mobility' | 'hockey';

export type MoodType = 'great' | 'okay' | 'tired' | 'dead';

export interface BaseTrainingSession {
  id: string;
  date: string;
  time: string;
  sport: SportType;
  title: string;
  durationMinutes: number;
  rpe?: number;
  notes?: string;
  createdAt: string;
}

export interface SwimFields {
  swimDistanceMeters?: number;
  swimPacePer100m?: string;
  swimAvgHr?: number;
  swimMaxHr?: number;
  swimType?: 'pool' | 'open_water';
}

export interface BikeFields {
  bikeDistanceKm?: number;
  bikeAvgSpeedKph?: number;
  bikeAvgPower?: number;
  bikeAvgHr?: number;
  bikeMaxHr?: number;
  bikeIndoor?: boolean;
}

export interface RunFields {
  runDistanceKm?: number;
  runPacePerKm?: string;
  runAvgHr?: number;
  runMaxHr?: number;
  runSurface?: 'road' | 'trail' | 'track';
}

export interface StrengthFields {
  strengthFocus?: 'legs' | 'upper' | 'full_body' | 'core';
  strengthSetsApprox?: number;
}

export interface MobilityFields {
  mobilityFocus?: 'full_body' | 'hips' | 'hamstrings' | 'shoulders';
}

export interface HockeyFields {
  hockeyType?: 'game' | 'training' | 'public_skate';
  hockeyPosition?: 'forward' | 'defense' | 'goalie' | 'other';
  hockeyIceTimeMinutes?: number;
}

export type TrainingSession = BaseTrainingSession &
  Partial<SwimFields> &
  Partial<BikeFields> &
  Partial<RunFields> &
  Partial<StrengthFields> &
  Partial<MobilityFields> &
  Partial<HockeyFields>;

export interface DailyJournal {
  date: string;
  mood?: MoodType;
  fatigue?: number;
  notes?: string;
}

export interface MainEvent {
  eventName: string;
  eventDate: string;
}

export interface SportConfig {
  label: string;
  icon: string;
  color: string;
  bgColor: string;
}

export const sportConfigs: Record<SportType, SportConfig> = {
  swim: {
    label: 'Swim',
    icon: '🏊',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100'
  },
  bike: {
    label: 'Bike',
    icon: '🚴',
    color: 'text-green-600',
    bgColor: 'bg-green-100'
  },
  run: {
    label: 'Run',
    icon: '🏃',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100'
  },
  strength: {
    label: 'Strength',
    icon: '💪',
    color: 'text-red-600',
    bgColor: 'bg-red-100'
  },
  mobility: {
    label: 'Mobility',
    icon: '🧘',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100'
  },
  hockey: {
    label: 'Hockey',
    icon: '🏒',
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-100'
  }
};

export const moodConfigs: Record<MoodType, { emoji: string; label: string }> = {
  great: { emoji: '😀', label: 'Great' },
  okay: { emoji: '🙂', label: 'Okay' },
  tired: { emoji: '😐', label: 'Tired' },
  dead: { emoji: '😵', label: 'Dead' }
};
