import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

export const Settings: React.FC = () => {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();
      
      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRate = async () => {
    const newRate = prompt('Enter new hourly rate (kr./t)', profile?.hourly_rate || '175.00');
    if (newRate && !isNaN(Number(newRate))) {
      try {
        const { error } = await supabase
          .from('profiles')
          .update({ hourly_rate: Number(newRate) })
          .eq('id', user?.id);
        
        if (error) throw error;
        setProfile({ ...profile, hourly_rate: Number(newRate) });
      } catch (error) {
        console.error('Error updating rate:', error);
        alert('Failed to update hourly rate');
      }
    }
  };

  if (loading) return <div className="text-center text-on-surface-variant">Loading settings...</div>;

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-label-caps font-label-caps text-on-surface-variant uppercase ml-4 mb-2 tracking-wider">Account</h2>
        <div className="bg-surface-container-lowest rounded-xl overflow-hidden border border-outline-variant/30">
          <div className="w-full flex items-center justify-between p-4 bg-surface-container-lowest">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-primary-container text-primary flex items-center justify-center">
                <span className="material-symbols-outlined icon-fill text-[20px]" data-icon="person">person</span>
              </div>
              <div className="flex flex-col">
                <span className="text-body-lg font-body-lg text-on-surface">{profile?.full_name || 'User'}</span>
                <span className="text-label-md font-label-md text-on-surface-variant">{user?.email}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-label-caps font-label-caps text-on-surface-variant uppercase ml-4 mb-2 tracking-wider">Work Preferences</h2>
        <div className="bg-surface-container-lowest rounded-xl overflow-hidden border border-outline-variant/30">
          <button onClick={handleUpdateRate} className="w-full flex items-center justify-between p-4 bg-surface-container-lowest hover:bg-surface-container-low transition-colors active:bg-surface-variant">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-surface-variant text-on-surface-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" data-icon="payments">payments</span>
              </div>
              <span className="text-body-lg font-body-lg text-on-surface">Hourly Rate</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-body-lg font-body-lg text-on-surface-variant">{profile?.hourly_rate ? `${Number(profile.hourly_rate).toFixed(2).replace('.', ',')} kr./t` : 'Set Rate'}</span>
              <span className="material-symbols-outlined text-outline-variant">chevron_right</span>
            </div>
          </button>
        </div>
      </section>

      <section>
        <h2 className="text-label-caps font-label-caps text-on-surface-variant uppercase ml-4 mb-2 tracking-wider">App Settings</h2>
        <div className="bg-surface-container-lowest rounded-xl overflow-hidden border border-outline-variant/30 flex flex-col">
          <button className="w-full flex items-center justify-between p-4 bg-surface-container-lowest hover:bg-surface-container-low transition-colors active:bg-surface-variant">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-surface-variant text-on-surface-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" data-icon="download">download</span>
              </div>
              <span className="text-body-lg font-body-lg text-on-surface">Export Data</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-body-lg font-body-lg text-on-surface-variant">CSV/PDF</span>
              <span className="material-symbols-outlined text-outline-variant">chevron_right</span>
            </div>
          </button>
          
          <div className="ml-16 h-px bg-outline-variant/30"></div>
          
          <button onClick={signOut} className="w-full flex items-center justify-between p-4 bg-surface-container-lowest hover:bg-surface-container-low transition-colors active:bg-surface-variant text-error">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-error-container text-error flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]" data-icon="logout">logout</span>
              </div>
              <span className="text-body-lg font-body-lg">Sign Out</span>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
