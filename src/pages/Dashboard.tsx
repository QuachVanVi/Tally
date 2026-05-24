import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { format, differenceInSeconds, parseISO } from 'date-fns';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeShift, setActiveShift] = useState<any>(null);
  const [todayShifts, setTodayShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [localStartTime, setLocalStartTime] = useState<Date | null>(null);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    const startTimeToUse = localStartTime || (activeShift ? new Date(activeShift.start_time) : null);
    
    if (startTimeToUse) {
      interval = setInterval(() => {
        const now = new Date();
        setElapsedSeconds(Math.max(0, differenceInSeconds(now, startTimeToUse)));
      }, 1000);
    } else {
      setElapsedSeconds(0);
    }
    return () => clearInterval(interval);
  }, [activeShift, localStartTime]);

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([fetchActiveShift(), fetchTodayShifts()]);
    setLoading(false);
  };

  const fetchActiveShift = async () => {
    try {
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .eq('user_id', user?.id)
        .eq('status', 'active')
        .single();
        
      if (error && error.code !== 'PGRST116') throw error;
      setActiveShift(data);
    } catch (error) {
      console.error('Error fetching active shift:', error);
    }
  };

  const fetchTodayShifts = async () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    
    try {
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .eq('user_id', user?.id)
        .gte('start_time', start.toISOString())
        .lte('start_time', end.toISOString())
        .order('start_time', { ascending: true });
        
      if (error) throw error;
      setTodayShifts(data || []);
    } catch (error) {
      console.error('Error fetching today shifts:', error);
    }
  };

  const handleCheckIn = async () => {
    if (!user) return;
    setLoading(true);
    const now = new Date();
    setLocalStartTime(now);
    try {
      const { data, error } = await supabase
        .from('shifts')
        .insert([{
          user_id: user.id,
          start_time: now.toISOString(),
          status: 'active'
        }])
        .select()
        .single();
        
      if (error) throw error;
      setActiveShift(data);
      fetchTodayShifts(); // Refresh list
    } catch (error) {
      console.error('Error checking in:', error);
      setLocalStartTime(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!activeShift) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from('shifts')
        .update({
          end_time: new Date().toISOString(),
          status: 'completed'
        })
        .eq('id', activeShift.id);
        
      if (error) throw error;
      setActiveShift(null);
      fetchTodayShifts(); // Refresh list
    } catch (error) {
      console.error('Error checking out:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-stack-lg h-full overflow-y-auto pb-6">
      
      {/* Timer Card */}
      <section className="bg-surface-container-lowest rounded-xl p-inset-card flex flex-col items-center shadow-sm border border-surface-variant">
        <h2 className="text-label-caps text-on-surface-variant mb-stack-sm uppercase">
          {activeShift ? 'Current Shift' : 'Ready to work'}
        </h2>
        <div className="text-display font-mono text-primary mb-stack-md">
          {activeShift ? formatDuration(elapsedSeconds) : '00:00:00'}
        </div>
        <p className="text-body-sm text-on-surface-variant mb-stack-lg">
          {activeShift ? `Started at ${format(new Date(activeShift.start_time), 'HH:mm')}` : 'Check in to start your timer'}
        </p>
        
        <div className="flex gap-4 w-full">
          {!activeShift ? (
            <button 
              onClick={handleCheckIn}
              disabled={loading}
              className="flex-1 bg-primary text-on-primary rounded-lg py-3 text-body-lg font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
              Check In
            </button>
          ) : (
            <>
              <button disabled className="flex-1 bg-secondary text-on-secondary rounded-lg py-3 text-body-lg font-medium flex items-center justify-center gap-2 opacity-80 cursor-default">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                Active
              </button>
              <button 
                onClick={handleCheckOut}
                disabled={loading}
                className="flex-1 bg-error text-on-error rounded-lg py-3 text-body-lg font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>stop</span>
                End Shift
              </button>
            </>
          )}
        </div>
      </section>

      {/* Timeline / Schedule */}
      <section className="bg-surface-container-lowest rounded-xl border border-surface-variant overflow-hidden mb-6">
        <div className="p-inset-card border-b border-surface-variant flex justify-between items-center bg-surface">
          <h3 className="text-headline-sm text-on-background">Schedule • {format(new Date(), 'MMM d, yyyy')}</h3>
        </div>
        
        <div className="flex flex-col">
          {(() => {
            const scheduledShifts = todayShifts.filter(s => s.status === 'scheduled');
            const workedShifts = todayShifts.filter(s => s.status !== 'scheduled');

            // Calculate total accumulated worked hours
            const totalWorkedHours = workedShifts.reduce((acc, shift) => {
              const sTime = parseISO(shift.start_time);
              const eTime = shift.end_time ? parseISO(shift.end_time) : null;
              if (eTime) {
                return acc + (eTime.getTime() - sTime.getTime()) / (1000 * 60 * 60);
              } else if (shift.status === 'active') {
                return acc + elapsedSeconds / 3600;
              }
              return acc;
            }, 0);

            return (
              <>
                {/* 1. Show Scheduled Shifts or Empty Message */}
                {scheduledShifts.length === 0 ? (
                  <div className="p-inset-card text-center text-on-surface-variant text-body-sm bg-surface-container-low">
                    No planned shifts today.
                  </div>
                ) : (
                  scheduledShifts.map(shift => {
                    const sTime = parseISO(shift.start_time);
                    const eTime = parseISO(shift.end_time);
                    const plannedHours = (eTime.getTime() - sTime.getTime()) / (1000 * 60 * 60);
                    const isCompleted = totalWorkedHours >= plannedHours;
                    const pillColor = isCompleted ? 'bg-secondary text-on-secondary' : 'bg-surface-variant text-on-surface-variant';
                    
                    return (
                      <div key={shift.id} className="p-inset-card border-b border-surface-variant bg-surface-container-lowest relative overflow-hidden">
                        {isCompleted && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-secondary"></div>}
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-body-lg font-bold text-on-background">
                            {format(sTime, 'HH:mm')} - {format(eTime, 'HH:mm')}
                          </span>
                          <span className={`text-label-caps px-2 py-0.5 rounded transition-colors ${pillColor}`}>
                            {totalWorkedHours.toFixed(1)}h / {plannedHours.toFixed(1)}h
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-on-surface-variant">
                          <span className="material-symbols-outlined text-[18px]">event_available</span>
                          <span className="text-body-sm font-medium">{shift.notes || 'Planned Shift'}</span>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* 2. Show Individual Check-ins Underneath */}
                {workedShifts.length > 0 && (
                  <div className="bg-surface-container-low p-2">
                    <h4 className="text-label-caps text-on-surface-variant uppercase tracking-wider ml-2 mb-2 mt-2">Log</h4>
                    <div className="flex flex-col gap-2">
                      {workedShifts.map((shift) => {
                        const sTime = parseISO(shift.start_time);
                        const eTime = shift.end_time ? parseISO(shift.end_time) : null;
                        
                        let hours = 0;
                        if (eTime) {
                          hours = (eTime.getTime() - sTime.getTime()) / (1000 * 60 * 60);
                        } else if (shift.status === 'active') {
                          hours = elapsedSeconds / 3600;
                        }

                        return (
                          <div key={shift.id} className="p-3 bg-white rounded-lg border border-outline-variant/30 flex justify-between items-center mx-1 shadow-sm">
                            <div className="flex flex-col">
                              <span className="text-body-sm font-semibold text-on-background">
                                {format(sTime, 'HH:mm')} - {eTime ? format(eTime, 'HH:mm') : 'Now'}
                              </span>
                              <span className="text-label-md text-on-surface-variant flex items-center gap-1">
                                <span className="material-symbols-outlined text-[14px]">
                                  {shift.status === 'active' ? 'play_circle' : 'check_circle'}
                                </span>
                                {shift.status === 'active' ? 'Clocked In' : 'Completed'}
                              </span>
                            </div>
                            <span className="text-label-caps px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed">
                              +{hours.toFixed(1)}h
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      </section>

    </div>
  );
};
