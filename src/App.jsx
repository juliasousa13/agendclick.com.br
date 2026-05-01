import { useState, useEffect } from 'react';
import { startOfWeek, addDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAuth } from './contexts/AuthContext';
import { supabase } from './lib/supabase';
import ScheduleEditor from './components/ScheduleEditor';
import DesignEditor from './components/DesignEditor';
import SchedulePreview from './components/SchedulePreview';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import { defaultSchedule, defaultContacts } from './data/defaultSchedule';
import './index.css';

function App() {
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  
  const monday = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = [0, 1, 2, 3, 4].map(i => addDays(monday, i));
  const dayKeys = weekDays.map(d => format(d, 'yyyy-MM-dd'));

  const { user, profile, logout } = useAuth();

  const [schedule, setSchedule] = useState(defaultSchedule);
  const [contacts, setContacts] = useState(defaultContacts);
  const [designConfig, setDesignConfig] = useState({
    backgroundColor: '#0c8bb3',
    columnColor: '#d50000',
    textColor: '#ffffff',
    showMascot: true,
    showDecorations: true,
    showWhatsapp: true
  });
  
  const [formatType, setFormatType] = useState('square');
  const [activeTab, setActiveTab] = useState('dados'); 
  const [appView, setAppView] = useState('app'); // 'app' or 'admin'

  // Fetch user data on mount or when profile changes
  useEffect(() => {
    if (user && profile) {
      loadUserData();
    }
  }, [user, profile]);

  const loadUserData = async () => {
    // Carregar schedule (pegaremos todas e remontaremos o objeto JSON)
    const { data: schedData } = await supabase
      .from('schedules')
      .select('date_key, doctors_data, is_holiday')
      .eq('profile_id', user.id);
      
    if (schedData && schedData.length > 0) {
      const newSched = {};
      schedData.forEach(s => {
        newSched[s.date_key] = s.is_holiday ? [{ isHoliday: true }] : s.doctors_data;
      });
      setSchedule(newSched);
    }

    // Carregar configurações
    const { data: setData } = await supabase
      .from('user_settings')
      .select('design_config, contacts_data')
      .eq('profile_id', user.id)
      .single();

    if (setData) {
      if (setData.design_config) setDesignConfig(setData.design_config);
      if (setData.contacts_data) setContacts(setData.contacts_data);
    }
  };

  // Sync to Supabase
  useEffect(() => {
    if (!user) return;
    const saveSettings = async () => {
      await supabase.from('user_settings').upsert({
        profile_id: user.id,
        design_config: designConfig,
        contacts_data: contacts,
        updated_at: new Date()
      });
    };
    const timer = setTimeout(saveSettings, 1000); // debounce
    return () => clearTimeout(timer);
  }, [designConfig, contacts, user]);

  // Sync schedule explicitly when it changes (debounce)
  useEffect(() => {
    if (!user) return;
    const saveSchedules = async () => {
      for (const dateKey of Object.keys(schedule)) {
        const dayData = schedule[dateKey];
        const isHoliday = dayData.length > 0 && dayData[0].isHoliday;
        await supabase.from('schedules').upsert({
          profile_id: user.id,
          date_key: dateKey,
          doctors_data: isHoliday ? [] : dayData,
          is_holiday: isHoliday
        }, { onConflict: 'profile_id, date_key' });
      }
    };
    const timer = setTimeout(saveSchedules, 1000);
    return () => clearTimeout(timer);
  }, [schedule, user]);

  if (!user) {
    return <Login />;
  }

  if (appView === 'admin' && profile?.role === 'admin') {
    return (
      <div className="admin-wrapper">
        <div style={{ padding: '10px 40px', background: 'white', display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eee' }}>
          <button onClick={() => setAppView('app')} className="btn btn-outline">← Voltar para App</button>
          <button onClick={logout} className="btn btn-outline">Sair da Conta</button>
        </div>
        <AdminPanel />
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="app-top-nav" style={{ position: 'absolute', top: 10, right: 10, zIndex: 100, display: 'flex', gap: 10 }}>
        {profile?.role === 'admin' && (
          <button onClick={() => setAppView('admin')} className="btn btn-primary" style={{ padding: '5px 10px', fontSize: 12 }}>
            Painel Admin
          </button>
        )}
        <button onClick={logout} className="btn btn-outline" style={{ padding: '5px 10px', fontSize: 12 }}>
          Sair ({profile?.department || user.email})
        </button>
      </div>
      <div className="editor-panel">
        <div className="panel-tabs">
          <button 
            className={`panel-tab ${activeTab === 'dados' ? 'active' : ''}`}
            onClick={() => setActiveTab('dados')}
          >
            📅 Editar Agenda
          </button>
          <button 
            className={`panel-tab ${activeTab === 'design' ? 'active' : ''}`}
            onClick={() => setActiveTab('design')}
          >
            🎨 Editar Design
          </button>
        </div>

        <div className="panel-content">
          {activeTab === 'dados' ? (
            <ScheduleEditor 
              schedule={schedule} 
              setSchedule={setSchedule} 
              contacts={contacts}
              setContacts={setContacts}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              weekDays={weekDays}
              dayKeys={dayKeys}
            />
          ) : (
            <DesignEditor 
              designConfig={designConfig}
              setDesignConfig={setDesignConfig}
            />
          )}
        </div>
      </div>
      <div className="preview-panel">
        <div className="top-bar">
          <div className="format-selector">
            <button 
              className={`btn ${formatType === 'square' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFormatType('square')}
            >
              Quadrado (Post)
            </button>
            <button 
              className={`btn ${formatType === 'stories' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFormatType('stories')}
            >
              Stories (Vertical)
            </button>
          </div>
        </div>
        
        <SchedulePreview 
          schedule={schedule} 
          contacts={contacts} 
          format={formatType}
          weekDays={weekDays}
          dayKeys={dayKeys}
          designConfig={designConfig}
        />
      </div>
    </div>
  );
}

export default App;
