"use client";

import { useMemo } from 'react';
import { useData } from '@/lib/data-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { sportConfigs, SportType } from '@/lib/types';
import { Plus, Target } from 'lucide-react';
import { formatDuration, getSessionMetrics, getSessionDistance, getWeekStart } from '@/lib/session-utils';

interface DashboardProps {
  onAddSession: (sport?: SportType) => void;
  onSetEvent: () => void;
  onEditSession: (session: any) => void;
  onAddJournal: () => void;
}

export function DashboardV2({ onAddSession, onSetEvent, onEditSession, onAddJournal }: DashboardProps) {
  const { sessions, mainEvent, isLoaded } = useData();

  const countdown = useMemo(() => {
    if (!mainEvent?.eventDate) return null;
    const eventDate = new Date(mainEvent.eventDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);
    const diffTime = eventDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }, [mainEvent]);

  const monthStats = useMemo(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    monthStart.setHours(0, 0, 0, 0);

    const thisMonthSessions = sessions.filter((s) => {
      const sessionDate = new Date(s.date);
      return sessionDate >= monthStart;
    });

    const stats: Record<SportType, { time: number; distance: number; count: number }> = {
      swim: { time: 0, distance: 0, count: 0 },
      bike: { time: 0, distance: 0, count: 0 },
      run: { time: 0, distance: 0, count: 0 },
      strength: { time: 0, distance: 0, count: 0 },
      mobility: { time: 0, distance: 0, count: 0 },
      hockey: { time: 0, distance: 0, count: 0 },
    };

    thisMonthSessions.forEach((session) => {
      stats[session.sport].time += session.durationMinutes;
      stats[session.sport].distance += getSessionDistance(session);
      stats[session.sport].count += 1;
    });

    return stats;
  }, [sessions]);

  const recentSessions = useMemo(() => {
    return [...sessions]
      .sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date);
        if (dateCompare !== 0) return dateCompare;
        return b.time.localeCompare(a.time);
      })
      .slice(0, 5);
  }, [sessions]);

  const last4WeeksData = useMemo(() => {
    const weeks = [];
    const now = new Date();

    for (let i = 3; i >= 0; i--) {
      const weekStart = getWeekStart(now);
      weekStart.setDate(weekStart.getDate() - (i * 7));
      weekStart.setHours(0, 0, 0, 0);

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);

      const weekSessions = sessions.filter((s) => {
        const sessionDate = new Date(s.date);
        return sessionDate >= weekStart && sessionDate < weekEnd;
      });

      const totalTime = weekSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
      const totalCount = weekSessions.length;

      weeks.push({
        label: i === 0 ? 'W (Current)' : `W-${i}`,
        time: totalTime,
        count: totalCount,
      });
    }

    return weeks;
  }, [sessions]);

  const weekComparison = useMemo(() => {
    if (last4WeeksData.length < 2) return null;
    const current = last4WeeksData[3].time;
    const previous = last4WeeksData[2].time;
    if (previous === 0) return null;
    const change = Math.round(((current - previous) / previous) * 100);
    return change;
  }, [last4WeeksData]);

  const totalSessionsLast4Weeks = last4WeeksData.reduce((sum, w) => sum + w.count, 0);
  const avgSessionsPerWeek = Math.round(totalSessionsLast4Weeks / 4);
  const avgHoursPerWeek = Math.round(last4WeeksData.reduce((sum, w) => sum + w.time, 0) / 4 / 60);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {mainEvent?.eventDate ? (
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
          <CardContent className="py-3 px-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-blue-600" />
                <div>
                  <div className="font-semibold text-gray-900">{mainEvent.eventName}</div>
                  <div className="text-sm text-blue-700">
                    {countdown !== null && countdown > 0 && (
                      <span className="font-medium">
                        {countdown} day{countdown !== 1 ? 's' : ''} to go
                      </span>
                    )}
                    {countdown !== null && countdown === 0 && (
                      <span className="font-medium text-green-700">Event day is today!</span>
                    )}
                    {countdown !== null && countdown < 0 && (
                      <span className="font-medium text-gray-600">Event completed</span>
                    )}
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={onSetEvent}>
                Edit
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-2 border-dashed">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Set Your Main Event
            </CardTitle>
            <CardDescription>
              Add your target race to see a countdown and stay motivated
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={onSetEvent}>
              <Plus className="w-4 h-4 mr-2" />
              Set Main Event
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold">This Month</h2>
        <div className="flex gap-2">
          <Button onClick={() => onAddSession()} size="sm" variant="outline">
            <Plus className="w-4 h-4 mr-1" />
            Session
          </Button>
          <Button onClick={onAddJournal} size="sm">
            <Plus className="w-4 h-4 mr-1" />
            Journal
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
        {(Object.keys(sportConfigs) as SportType[]).map((sport) => {
          const config = sportConfigs[sport];
          const stat = monthStats[sport];
          const hasData = stat.time > 0;

          return (
            <Card
              key={sport}
              className={`cursor-pointer transition-all hover:shadow-md ${hasData ? config.bgColor : 'bg-gray-50'}`}
              onClick={() => onAddSession(sport)}
            >
              <CardContent className="p-2">
                <div className="flex flex-col items-center text-center space-y-1">
                  <span className="text-2xl">{config.icon}</span>
                  <div className="font-medium text-xs">{config.label}</div>
                  <div className="text-base font-bold">
                    {formatDuration(stat.time)}
                  </div>
                  {stat.distance > 0 && (
                    <div className="text-xs text-gray-600">
                      {stat.distance.toFixed(1)} km
                    </div>
                  )}
                  <div className="text-xs text-gray-500">
                    {stat.count}×
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Recent Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          {recentSessions.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              No sessions yet. Add your first session!
            </div>
          ) : (
            <div className="space-y-2">
              {recentSessions.map((session) => {
                const config = sportConfigs[session.sport];
                const metrics = getSessionMetrics(session);
                const dateObj = new Date(session.date);
                const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

                return (
                  <button
                    key={session.id}
                    onClick={() => onEditSession(session)}
                    className="w-full flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors text-left"
                  >
                    <span className="text-xl">{config.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm">{session.title}</span>
                        {session.rpe && (
                          <span className="px-1.5 py-0.5 bg-gray-100 text-xs rounded">
                            {session.rpe}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">
                        {dateStr} • {metrics || formatDuration(session.durationMinutes)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Last 4 Weeks Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {last4WeeksData.map((week, idx) => {
              const prevWeek = idx > 0 ? last4WeeksData[idx - 1] : null;
              let weekChange = null;
              if (prevWeek && prevWeek.time > 0) {
                weekChange = Math.round(((week.time - prevWeek.time) / prevWeek.time) * 100);
              }

              const maxTime = Math.max(...last4WeeksData.map((w) => w.time), 1);

              let barColor = 'bg-blue-600';
              if (weekChange !== null) {
                if (weekChange < -20) barColor = 'bg-blue-400';
                else if (weekChange > 20) barColor = 'bg-orange-500';
              }

              return (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium">{week.label}</span>
                    <span className="text-gray-600">
                      {formatDuration(week.time)}
                      {weekChange !== null && (
                        <span
                          className={`ml-2 ${
                            weekChange > 0 ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          ({weekChange > 0 ? '+' : ''}{weekChange}%)
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${barColor} h-2 rounded-full transition-all`}
                      style={{
                        width: `${Math.min((week.time / maxTime) * 100, 100)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg space-y-1 text-sm">
            <div className="font-medium text-gray-700">
              Total sessions last 4 weeks: <span className="font-bold">{totalSessionsLast4Weeks}</span>
            </div>
            <div className="text-gray-600">
              Average per week: {avgSessionsPerWeek} sessions, {avgHoursPerWeek}h
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
