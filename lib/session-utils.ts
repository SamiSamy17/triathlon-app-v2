import { TrainingSession, SportType } from './types';

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}

export function getSessionMetrics(session: TrainingSession): string {
  switch (session.sport) {
    case 'swim':
      const swimDist = session.swimDistanceMeters ? `${(session.swimDistanceMeters / 1000).toFixed(1)} km` : '';
      const swimPace = session.swimPacePer100m ? `${session.swimPacePer100m}/100m` : '';
      return [swimDist, swimPace].filter(Boolean).join(' • ');

    case 'bike':
      const bikeDist = session.bikeDistanceKm ? `${session.bikeDistanceKm} km` : '';
      const bikeSpeed = session.bikeAvgSpeedKph ? `${session.bikeAvgSpeedKph} km/h` : '';
      const bikePower = session.bikeAvgPower ? `${session.bikeAvgPower}w` : '';
      return [bikeDist, bikeSpeed || bikePower].filter(Boolean).join(' • ');

    case 'run':
      const runDist = session.runDistanceKm ? `${session.runDistanceKm} km` : '';
      const runPace = session.runPacePerKm ? `${session.runPacePerKm}/km` : '';
      return [runDist, runPace].filter(Boolean).join(' • ');

    case 'strength':
      const focus = session.strengthFocus ? session.strengthFocus.replace('_', ' ') : '';
      return focus ? `${formatDuration(session.durationMinutes)} • ${focus}` : formatDuration(session.durationMinutes);

    case 'mobility':
      const mobFocus = session.mobilityFocus ? session.mobilityFocus.replace('_', ' ') : '';
      return mobFocus ? `${formatDuration(session.durationMinutes)} • ${mobFocus}` : formatDuration(session.durationMinutes);

    case 'hockey':
      const hockeyType = session.hockeyType || '';
      return hockeyType ? `${formatDuration(session.durationMinutes)} • ${hockeyType}` : formatDuration(session.durationMinutes);

    default:
      return formatDuration(session.durationMinutes);
  }
}

export function getSessionDistance(session: TrainingSession): number {
  switch (session.sport) {
    case 'swim':
      return (session.swimDistanceMeters || 0) / 1000;
    case 'bike':
      return session.bikeDistanceKm || 0;
    case 'run':
      return session.runDistanceKm || 0;
    default:
      return 0;
  }
}

export function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

export function getISOWeek(date: Date): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}
