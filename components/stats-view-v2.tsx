"use client";

import { useState, useMemo } from 'react';
import { useData } from '@/lib/data-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { sportConfigs, SportType } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { formatDuration, getWeekStart } from '@/lib/session-utils';

export function StatsViewV2() {
  const { sessions } = useData();
  const [timeRange, setTimeRange] = useState<'4weeks' | '3months' | '12months'>('4weeks');
  const [sportFilter, setSportFilter] = useState<SportType | 'all'>('all');

  const { weeklyData, monthlyData } = useMemo(() => {
    const now = new Date();
    let startDate: Date;

    if (timeRange === '4weeks') {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 28);
    } else if (timeRange === '3months') {
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - 3);
    } else {
      startDate = new Date(now);
      startDate.setFullYear(now.getFullYear() - 1);
    }

    const filteredSessions = sessions.filter((s) => {
      const sessionDate = new Date(s.date);
      const matchesRange = sessionDate >= startDate;
      const matchesSport = sportFilter === 'all' || s.sport === sportFilter;
      return matchesRange && matchesSport;
    });

    const weeklyMap = new Map<string, { time: number; count: number }>();
    const monthlyMap = new Map<string, { time: number; count: number }>();

    filteredSessions.forEach((session) => {
      const sessionDate = new Date(session.date);

      const weekStart = getWeekStart(sessionDate);
      const weekKey = weekStart.toISOString().split('T')[0];
      const existing = weeklyMap.get(weekKey) || { time: 0, count: 0 };
      weeklyMap.set(weekKey, {
        time: existing.time + session.durationMinutes,
        count: existing.count + 1,
      });

      const monthKey = `${sessionDate.getFullYear()}-${String(sessionDate.getMonth() + 1).padStart(2, '0')}`;
      const existingMonth = monthlyMap.get(monthKey) || { time: 0, count: 0 };
      monthlyMap.set(monthKey, {
        time: existingMonth.time + session.durationMinutes,
        count: existingMonth.count + 1,
      });
    });

    const weeklyData = Array.from(weeklyMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, data]) => ({
        week: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        time: data.time,
        count: data.count,
      }));

    const monthlyData = Array.from(monthlyMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, data]) => {
        const [year, month] = date.split('-');
        const monthName = new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
        });
        return {
          month: monthName,
          time: data.time,
          count: data.count,
        };
      });

    return { weeklyData, monthlyData };
  }, [sessions, timeRange, sportFilter]);

  const maxWeeklyTime = Math.max(...weeklyData.map((w) => w.time), 1);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Time Range</Label>
              <Select value={timeRange} onValueChange={(v: any) => setTimeRange(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="4weeks">Last 4 weeks</SelectItem>
                  <SelectItem value="3months">Last 3 months</SelectItem>
                  <SelectItem value="12months">Last 12 months</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Sport</Label>
              <Select value={sportFilter} onValueChange={(v: any) => setSportFilter(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sports</SelectItem>
                  {(Object.keys(sportConfigs) as SportType[]).map((sport) => (
                    <SelectItem key={sport} value={sport}>
                      {sportConfigs[sport].icon} {sportConfigs[sport].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {weeklyData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Weekly Training Volume</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {weeklyData.map((week, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium">{week.week}</span>
                    <span className="text-gray-600">
                      {formatDuration(week.time)} • {week.count} session{week.count !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{
                        width: `${(week.time / maxWeeklyTime) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {monthlyData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Monthly Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {monthlyData.map((month, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                >
                  <span className="font-medium">{month.month}</span>
                  <div className="text-right">
                    <div className="font-semibold">{formatDuration(month.time)}</div>
                    <div className="text-sm text-gray-600">
                      {month.count} session{month.count !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {weeklyData.length === 0 && monthlyData.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center text-gray-500">
            No data available for the selected filters
          </CardContent>
        </Card>
      )}
    </div>
  );
}
