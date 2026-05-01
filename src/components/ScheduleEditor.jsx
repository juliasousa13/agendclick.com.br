import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Check, Phone, Calendar as CalendarIcon } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import './ScheduleEditor.css';

const daysNames = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];

export default function ScheduleEditor({ schedule, setSchedule, contacts, setContacts, selectedDate, setSelectedDate, weekDays, dayKeys }) {
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [editingId, setEditingId] = useState(null);

  // When week changes, reset active tab to 0 (Monday)
  useEffect(() => {
    setActiveTabIdx(0);
    setEditingId(null);
  }, [selectedDate]);

  const activeDayKey = dayKeys[activeTabIdx];
  const activeDaySchedule = schedule[activeDayKey] || [];

  const addDoctor = () => {
    const newDoc = {
      id: uuidv4(),
      name: "Novo Doutor(a)",
      specialty: "Especialidade",
      procedures: ["Procedimento"],
      isHoliday: false
    };
    setSchedule(prev => ({
      ...prev,
      [activeDayKey]: [...(prev[activeDayKey] || []), newDoc]
    }));
    setEditingId(newDoc.id);
  };

  const removeDoctor = (id) => {
    setSchedule(prev => ({
      ...prev,
      [activeDayKey]: (prev[activeDayKey] || []).filter(doc => doc.id !== id)
    }));
  };

  const updateDoctor = (id, field, value) => {
    setSchedule(prev => ({
      ...prev,
      [activeDayKey]: (prev[activeDayKey] || []).map(doc => {
        if (doc.id === id) {
          if (field === 'procedures') {
            return { ...doc, procedures: [value] };
          }
          return { ...doc, [field]: value };
        }
        return doc;
      })
    }));
  };

  const toggleHoliday = () => {
    const isCurrentlyHoliday = activeDaySchedule.length > 0 && activeDaySchedule[0].isHoliday;
    
    if (isCurrentlyHoliday) {
      setSchedule(prev => ({ ...prev, [activeDayKey]: [] }));
    } else {
      setSchedule(prev => ({
        ...prev,
        [activeDayKey]: [{ id: uuidv4(), name: "Feriado", specialty: "", procedures: [], isHoliday: true }]
      }));
    }
  };

  const handleContactChange = (id, newNumber) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, number: newNumber } : c));
  };

  const handleDateChange = (e) => {
    if (e.target.value) {
      // Create date parsing correctly considering timezone offset issues with simple strings
      const [year, month, day] = e.target.value.split('-');
      setSelectedDate(new Date(year, month - 1, day));
    }
  };

  return (
    <div className="editor-wrapper">
      <div className="editor-header">
        <h2>Editor de Agenda</h2>
        <p>Selecione a semana e preencha os dados.</p>
        
        <div className="calendar-selector">
          <label><CalendarIcon size={18} /> Semana de:</label>
          <input 
            type="date" 
            value={format(selectedDate, 'yyyy-MM-dd')}
            onChange={handleDateChange}
            className="date-input"
          />
        </div>
      </div>

      <div className="day-tabs">
        {weekDays.map((day, idx) => (
          <button 
            key={idx}
            className={`day-tab ${activeTabIdx === idx ? 'active' : ''}`}
            onClick={() => setActiveTabIdx(idx)}
            title={format(day, "dd 'de' MMMM", { locale: ptBR })}
          >
            <span className="tab-day-name">{daysNames[idx]}</span>
            <span className="tab-date">{format(day, 'dd/MM')}</span>
          </button>
        ))}
      </div>

      <div className="day-content">
        <div className="day-actions">
          <h3>{daysNames[activeTabIdx]} ({format(weekDays[activeTabIdx], 'dd/MM')})</h3>
          <label className="holiday-toggle">
            <input 
              type="checkbox" 
              checked={activeDaySchedule.length > 0 && activeDaySchedule[0].isHoliday}
              onChange={toggleHoliday}
            />
            Marcar como Feriado
          </label>
        </div>

        {!(activeDaySchedule.length > 0 && activeDaySchedule[0].isHoliday) && (
          <div className="doctors-list">
            {activeDaySchedule.map((doctor) => (
              <div key={doctor.id} className="doctor-edit-card">
                {editingId === doctor.id ? (
                  <div className="doctor-form">
                    <input 
                      type="text" 
                      value={doctor.name} 
                      onChange={(e) => updateDoctor(doctor.id, 'name', e.target.value)}
                      placeholder="Nome do Profissional (ex: Dra. Fulana)"
                    />
                    <input 
                      type="text" 
                      value={doctor.specialty} 
                      onChange={(e) => updateDoctor(doctor.id, 'specialty', e.target.value)}
                      placeholder="Especialidade (ex: Clínica Geral)"
                    />
                    <textarea 
                      value={doctor.procedures[0] || ''} 
                      onChange={(e) => updateDoctor(doctor.id, 'procedures', e.target.value)}
                      placeholder="Procedimentos (ex: Avaliação, Limpeza, Canal)"
                      rows={2}
                    />
                    <button className="btn-save" onClick={() => setEditingId(null)}>
                      <Check size={16} /> Salvar
                    </button>
                  </div>
                ) : (
                  <div className="doctor-info">
                    <div className="info-text">
                      <h4>{doctor.name}</h4>
                      <span className="spec">{doctor.specialty}</span>
                      <p className="proc">{doctor.procedures[0]}</p>
                    </div>
                    <div className="action-buttons">
                      <button onClick={() => setEditingId(doctor.id)} className="btn-icon edit" title="Editar">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => removeDoctor(doctor.id)} className="btn-icon delete" title="Remover">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <button className="btn-add" onClick={addDoctor}>
              <Plus size={16} /> Adicionar Profissional
            </button>
          </div>
        )}
      </div>

      <div className="contacts-section">
        <h3><Phone size={18} /> Contatos WhatsApp</h3>
        {contacts.map((contact, index) => (
          <div key={contact.id} className="contact-input-group">
            <span>#{index + 1}</span>
            <input 
              type="text" 
              value={contact.number}
              onChange={(e) => handleContactChange(contact.id, e.target.value)}
              placeholder="(00) 000000000"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
