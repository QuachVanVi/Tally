import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { 
  format, addMonths, subMonths, startOfMonth, endOfMonth, 
  startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, parseISO 
} from 'date-fns';

export const Calendar: React.FC = () => {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [scheduledShifts, setScheduledShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  
  // Custom Shift State
  const [customStart, setCustomStart] = useState('09:00');
  const [customEnd, setCustomEnd] = useState('17:00');
  const [showCustom, setShowCustom] = useState(false);

  useEffect(() => {
    if (user) fetchScheduledShifts();
  }, [user, currentDate]);

  const fetchScheduledShifts = async () => {
    setLoading(true);
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    
    try {
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .eq('user_id', user?.id)
        .eq('status', 'scheduled')
        .gte('start_time', start.toISOString())
        .lte('start_time', end.toISOString())
        .order('start_time', { ascending: true });
        
      if (error) throw error;
      setScheduledShifts(data || []);
    } catch (error) {
      console.error('Error fetching scheduled shifts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddShift = async (startHour: number, endHour: number, notes: string = '') => {
    if (!user) return;
    setLoading(true);
    
    const start = new Date(selectedDate);
    start.setHours(startHour, 0, 0, 0);
    
    const end = new Date(selectedDate);
    end.setHours(endHour, 0, 0, 0);
    
    try {
      const { error } = await supabase
        .from('shifts')
        .insert([{
          user_id: user.id,
          start_time: start.toISOString(),
          end_time: end.toISOString(),
          status: 'scheduled',
          notes
        }]);
        
      if (error) throw error;
      setIsAdding(false);
      setShowCustom(false);
      fetchScheduledShifts();
    } catch (error) {
      console.error('Error adding schedule:', error);
      alert('Failed to add shift. Ensure you ran the SQL update script.');
      setLoading(false);
    }
  };

  const handleCustomAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const [sHour, sMin] = customStart.split(':').map(Number);
    const [eHour, eMin] = customEnd.split(':').map(Number);
    
    if (!user) return;
    setLoading(true);
    
    const start = new Date(selectedDate);
    start.setHours(sHour, sMin, 0, 0);
    const end = new Date(selectedDate);
    end.setHours(eHour, eMin, 0, 0);
    
    try {
      const { error } = await supabase.from('shifts').insert([{
        user_id: user.id,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        status: 'scheduled',
        notes: 'Custom Shift'
      }]);
      
      if (error) {
        alert('Failed to add custom shift.');
      } else {
        setIsAdding(false);
        setShowCustom(false);
        fetchScheduledShifts();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('shifts').delete().eq('id', id);
      setScheduledShifts(scheduledShifts.filter(s => s.id !== id));
    } catch (error) {
      console.error('Error deleting schedule:', error);
    }
  };

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-headline-lg font-headline-lg text-on-background">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-2 text-on-surface-variant">
          <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2 hover:bg-surface-variant rounded-full transition-colors"><span className="material-symbols-outlined">chevron_left</span></button>
          <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 hover:bg-surface-variant rounded-full transition-colors"><span className="material-symbols-outlined">chevron_right</span></button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = [];
    const startDate = startOfWeek(currentDate, { weekStartsOn: 0 }); // Sunday start
    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={i} className="text-center font-label-md text-label-md text-on-surface-variant uppercase mb-4">
          {format(addDays(startDate, i), 'E')}
        </div>
      );
    }
    return <div className="grid grid-cols-7 mb-2">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = day;
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isSelected = isSameDay(day, selectedDate);
        
        const hasShift = scheduledShifts.some(s => isSameDay(parseISO(s.start_time), cloneDay));

        days.push(
          <div
            key={day.toString()}
            onClick={() => { setSelectedDate(cloneDay); setIsAdding(false); setShowCustom(false); }}
            className={`flex flex-col items-center justify-start py-2 cursor-pointer transition-colors
              ${!isCurrentMonth ? 'text-on-surface-variant/30' : 'text-on-surface'}
            `}
          >
            <div className={`w-10 h-10 flex items-center justify-center rounded-full text-body-lg font-body-lg
              ${isSelected ? 'bg-primary text-on-primary font-semibold' : 'hover:bg-surface-variant'}
            `}>
              {format(day, 'd')}
            </div>
            <div className="h-2 w-2 mt-1 rounded-full">
              {hasShift && <div className="h-1.5 w-1.5 bg-primary rounded-full mx-auto" />}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(<div className="grid grid-cols-7" key={day.toString()}>{days}</div>);
      days = [];
    }
    return <div>{rows}</div>;
  };

  const selectedDateShifts = scheduledShifts.filter(s => isSameDay(parseISO(s.start_time), selectedDate));

  return (
    <div className="h-full flex flex-col px-margin-main py-6 overflow-y-auto">
      
      {/* Calendar Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-outline-variant/30 p-6 mb-6">
        {renderHeader()}
        {renderDays()}
        {renderCells()}
      </div>

      {/* Selected Date Details */}
      <div className="mb-4 flex justify-between items-end">
        <h3 className="text-label-caps font-label-caps text-on-surface-variant uppercase tracking-wider">
          {format(selectedDate, 'MMM d, yyyy')}
        </h3>
      </div>

      <div className="flex flex-col gap-4 pb-12">
        {selectedDateShifts.map(shift => {
          const sTime = parseISO(shift.start_time);
          const eTime = parseISO(shift.end_time);
          const hours = (eTime.getTime() - sTime.getTime()) / (1000 * 60 * 60);
          
          return (
            <div key={shift.id} className="bg-white rounded-xl shadow-sm border border-outline-variant/30 overflow-hidden flex relative group">
              <div className="w-1.5 bg-primary"></div>
              <div className="p-4 flex-1 flex items-center justify-between">
                <div>
                  <h4 className="font-headline-sm text-headline-sm text-on-background mb-1">
                    {format(sTime, 'HH:mm')} - {format(eTime, 'HH:mm')}
                  </h4>
                  <p className="text-body-sm text-on-surface-variant">{shift.notes || 'Scheduled Shift'}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="px-2 py-1 bg-primary-fixed text-primary font-label-md text-[11px] rounded-md">
                    {hours.toFixed(1)}h
                  </span>
                  <button onClick={() => handleDelete(shift.id)} className="text-error opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add Shift Flow */}
        {!isAdding ? (
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full py-4 border-2 border-dashed border-outline-variant rounded-xl text-primary font-label-md flex items-center justify-center gap-2 hover:bg-primary-fixed/20 transition-colors"
          >
            <span className="material-symbols-outlined">add</span> Add Shift
          </button>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-outline-variant/30 p-4 animate-in fade-in slide-in-from-top-2">
            {!showCustom ? (
              <div className="flex flex-col gap-2">
                <h4 className="font-label-md text-on-surface-variant mb-2">Select Pre-planned Shift</h4>
                <button onClick={() => handleAddShift(11, 16, 'Mid Shift')} className="w-full p-3 bg-surface-container-lowest border border-outline-variant rounded-lg text-left hover:bg-surface transition-colors flex justify-between">
                  <span className="font-body-lg">11:00 - 16:00</span>
                  <span className="text-on-surface-variant text-label-md">Mid Shift</span>
                </button>
                <button onClick={() => handleAddShift(16, 20, 'Evening Shift')} className="w-full p-3 bg-surface-container-lowest border border-outline-variant rounded-lg text-left hover:bg-surface transition-colors flex justify-between">
                  <span className="font-body-lg">16:00 - 20:00</span>
                  <span className="text-on-surface-variant text-label-md">Evening Shift</span>
                </button>
                <button onClick={() => handleAddShift(12, 20, 'Full Shift')} className="w-full p-3 bg-surface-container-lowest border border-outline-variant rounded-lg text-left hover:bg-surface transition-colors flex justify-between">
                  <span className="font-body-lg">12:00 - 20:00</span>
                  <span className="text-on-surface-variant text-label-md">Full Shift</span>
                </button>
                <div className="h-px bg-outline-variant/30 my-2"></div>
                <button onClick={() => setShowCustom(true)} className="w-full p-3 text-primary font-label-md text-center hover:bg-primary-fixed/20 rounded-lg transition-colors">
                  Custom Shift
                </button>
              </div>
            ) : (
              <form onSubmit={handleCustomAdd} className="flex flex-col gap-4">
                <h4 className="font-label-md text-on-surface-variant">Custom Time</h4>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-label-md mb-1">Start</label>
                    <input type="time" required value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="w-full h-11 px-3 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-lg focus:ring-2 focus:ring-primary outline-none"/>
                  </div>
                  <div className="flex-1">
                    <label className="block text-label-md mb-1">End</label>
                    <input type="time" required value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="w-full h-11 px-3 bg-surface-container-lowest border border-outline-variant rounded-lg text-body-lg focus:ring-2 focus:ring-primary outline-none"/>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="w-full h-11 bg-primary text-on-primary rounded-lg font-label-md hover:opacity-90">Save Custom Shift</button>
                <button type="button" onClick={() => setShowCustom(false)} className="w-full h-11 text-on-surface-variant font-label-md">Back</button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
