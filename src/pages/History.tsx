import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { format, parseISO, differenceInMinutes } from 'date-fns';

export const History: React.FC = () => {
  const { user } = useAuth();
  const [shifts, setShifts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchShifts();
    }
  }, [user]);

  const fetchShifts = async () => {
    try {
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .eq('user_id', user?.id)
        .in('status', ['completed', 'paid'])
        .order('start_time', { ascending: false });
        
      if (error) throw error;
      setShifts(data || []);
    } catch (error) {
      console.error('Error fetching shifts:', error);
    } finally {
      setLoading(false);
    }
  };

  // Group shifts by month (e.g. "October 2023")
  const groupedShifts = shifts.reduce((acc, shift) => {
    const monthYear = format(parseISO(shift.start_time), 'MMMM yyyy');
    if (!acc[monthYear]) acc[monthYear] = [];
    acc[monthYear].push(shift);
    return acc;
  }, {} as Record<string, any[]>);

  const formatDuration = (start: string, end: string, unpaidBreakMinutes: number) => {
    if (!end) return 'Active';
    const totalMinutes = differenceInMinutes(parseISO(end), parseISO(start)) - (unpaidBreakMinutes || 0);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours}h ${minutes}m`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-secondary-container text-on-secondary-container';
      case 'completed': return 'bg-surface-variant text-on-surface-variant';
      case 'active': return 'bg-primary-container text-on-primary-container';
      default: return 'bg-surface-variant text-on-surface-variant';
    }
  };

  const getStatusBorder = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-secondary';
      case 'active': return 'bg-primary';
      default: return 'bg-outline-variant';
    }
  };

  return (
    <>
      {/* Header & Search */}
      <div className="mb-stack-lg">
        <h2 className="text-headline-lg font-headline-lg text-on-background mb-4">History</h2>
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">search</span>
          <input className="w-full h-11 pl-10 pr-4 bg-white border border-outline-variant rounded-lg text-body-lg font-body-lg text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow" placeholder="Search shifts..." type="text" />
        </div>
        
        {/* Filters */}
        <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
          <button className="px-4 py-1.5 rounded-full bg-primary text-on-primary font-label-md text-label-md whitespace-nowrap">All Time</button>
          <button className="px-4 py-1.5 rounded-full bg-white border border-outline-variant text-on-surface-variant font-label-md text-label-md whitespace-nowrap">This Month</button>
          <button className="px-4 py-1.5 rounded-full bg-white border border-outline-variant text-on-surface-variant font-label-md text-label-md whitespace-nowrap">Last Month</button>
          <button className="px-4 py-1.5 rounded-full bg-white border border-outline-variant text-on-surface-variant font-label-md text-label-md whitespace-nowrap flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">filter_list</span> Filter
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center text-on-surface-variant">Loading history...</div>
      ) : Object.keys(groupedShifts).length === 0 ? (
        <div className="text-center text-on-surface-variant py-8">No shifts found. Check in to get started!</div>
      ) : (
        Object.entries(groupedShifts).map(([monthYear, monthShifts]) => (
          <section key={monthYear} className="mb-stack-lg">
            <h3 className="text-label-caps font-label-caps text-on-surface-variant uppercase tracking-wider mb-2 px-1">{monthYear}</h3>
            <div className="bg-white rounded-xl shadow-sm border border-outline-variant/50 overflow-hidden divide-y divide-outline-variant/30">
              {(monthShifts as any[]).map((shift: any) => (
                <div key={shift.id} className="p-inset-card flex items-center justify-between relative hover:bg-surface-container-lowest transition-colors cursor-pointer group">
                  <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl ${getStatusBorder(shift.status)}`}></div>
                  <div className="flex-1 pl-2">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-body-lg text-body-lg font-semibold text-on-surface">{format(parseISO(shift.start_time), 'EEEE, MMM d')}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${getStatusColor(shift.status)}`}>
                        {shift.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-on-surface-variant font-body-sm text-body-sm">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">schedule</span> 
                        {format(parseISO(shift.start_time), 'HH:mm')} - {shift.end_time ? format(parseISO(shift.end_time), 'HH:mm') : 'Now'}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="font-headline-sm text-headline-sm text-on-surface">{formatDuration(shift.start_time, shift.end_time, shift.unpaid_break_minutes)}</span>
                    <span className="material-symbols-outlined text-outline-variant group-hover:text-primary transition-colors">chevron_right</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </>
  );
};
