import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { format, parseISO } from 'date-fns';

export const Schedule: React.FC = () => {
  const { user } = useAuth();
  const [scheduledShifts, setScheduledShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');

  useEffect(() => {
    if (user) {
      fetchScheduledShifts();
    }
  }, [user]);

  const fetchScheduledShifts = async () => {
    try {
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .eq('user_id', user?.id)
        .eq('status', 'scheduled')
        .order('start_time', { ascending: true });
        
      if (error) throw error;
      setScheduledShifts(data || []);
    } catch (error) {
      console.error('Error fetching scheduled shifts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !date || !startTime || !endTime) return;

    setLoading(true);
    
    // Create Date objects from local inputs
    const startDateTime = new Date(`${date}T${startTime}`);
    const endDateTime = new Date(`${date}T${endTime}`);

    try {
      const { error } = await supabase
        .from('shifts')
        .insert([{
          user_id: user.id,
          start_time: startDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          status: 'scheduled'
        }]);
        
      if (error) throw error;
      
      // Reset form and refetch
      setIsAdding(false);
      setDate('');
      setStartTime('09:00');
      setEndTime('17:00');
      fetchScheduledShifts();
    } catch (error) {
      console.error('Error adding schedule:', error);
      alert('Failed to add schedule. Make sure you ran the SQL update script.');
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from('shifts').delete().eq('id', id);
      if (error) throw error;
      setScheduledShifts(scheduledShifts.filter(s => s.id !== id));
    } catch (error) {
      console.error('Error deleting schedule:', error);
    }
  };

  return (
    <div className="space-y-stack-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-headline-lg font-headline-lg text-on-background">Schedule</h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1 px-4 py-2 bg-primary-container text-on-primary-container rounded-full font-label-md text-label-md hover:opacity-80 transition-opacity"
        >
          <span className="material-symbols-outlined text-[18px]">{isAdding ? 'close' : 'add'}</span>
          {isAdding ? 'Cancel' : 'Add Shift'}
        </button>
      </div>

      {isAdding && (
        <div className="bg-surface rounded-xl shadow-sm border border-outline-variant p-4 mb-6">
          <h3 className="text-headline-sm font-headline-sm mb-4">Plan a Shift</h3>
          <form onSubmit={handleAddSchedule} className="flex flex-col gap-4">
            <div>
              <label className="block text-label-md text-on-surface-variant mb-1">Date</label>
              <input 
                type="date" 
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-11 px-3 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-lg focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-label-md text-on-surface-variant mb-1">Start Time</label>
                <input 
                  type="time" 
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full h-11 px-3 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-lg focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
              <div className="flex-1">
                <label className="block text-label-md text-on-surface-variant mb-1">End Time</label>
                <input 
                  type="time" 
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full h-11 px-3 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-lg focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full h-11 bg-primary text-on-primary rounded-lg font-label-md mt-2 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              Save Schedule
            </button>
          </form>
        </div>
      )}

      {loading && !isAdding ? (
        <div className="text-center text-on-surface-variant">Loading schedule...</div>
      ) : scheduledShifts.length === 0 ? (
        <div className="text-center text-on-surface-variant py-8 bg-surface rounded-xl border border-outline-variant/50">
          <span className="material-symbols-outlined text-[48px] mb-2 opacity-50">calendar_month</span>
          <p>No upcoming shifts scheduled.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-outline-variant/50 overflow-hidden divide-y divide-outline-variant/30">
          {scheduledShifts.map((shift) => (
            <div key={shift.id} className="p-inset-card flex items-center justify-between relative hover:bg-surface-container-lowest transition-colors group">
              <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl bg-outline-variant"></div>
              <div className="flex-1 pl-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-body-lg text-body-lg font-semibold text-on-surface">
                    {format(parseISO(shift.start_time), 'EEEE, MMM d')}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-variant text-on-surface-variant text-[10px] font-bold uppercase tracking-wide">
                    Planned
                  </span>
                </div>
                <div className="flex items-center gap-3 text-on-surface-variant font-body-sm text-body-sm">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">schedule</span> 
                    {format(parseISO(shift.start_time), 'HH:mm')} - {format(parseISO(shift.end_time), 'HH:mm')}
                  </span>
                </div>
              </div>
              <button 
                onClick={() => handleDelete(shift.id)}
                className="p-2 text-error hover:bg-error-container rounded-full transition-colors"
                aria-label="Delete scheduled shift"
              >
                <span className="material-symbols-outlined text-[20px]">delete</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
