import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import './AdminPanel.css';

export default function AdminPanel() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Registration form
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('user');
  const [newDept, setNewDept] = useState('');
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('profiles').select('*');
    if (!error && data) {
      setProfiles(data);
    }
    setLoading(false);
  };

  const handleRegisterUser = async (e) => {
    e.preventDefault();
    setMsg({ type: 'info', text: 'Criando usuário...' });
    
    try {
      // Create user in auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: newEmail,
        password: newPassword,
      });

      if (authError) throw authError;

      // The trigger automatically creates a profile, but we might want to update the role/dept
      // Wait a moment for trigger to run
      setTimeout(async () => {
        if (authData.user) {
           const { error: updateError } = await supabase
             .from('profiles')
             .update({ role: newRole, department: newDept })
             .eq('id', authData.user.id);
             
           if (updateError) console.error("Error updating profile:", updateError);
           fetchProfiles();
           setMsg({ type: 'success', text: 'Usuário criado com sucesso!' });
           setNewEmail('');
           setNewPassword('');
           setNewDept('');
        }
      }, 1000);

    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h2>Painel da Administradora</h2>
        <p>Gerencie os acessos dos gestores da clínica.</p>
      </div>

      <div className="admin-grid">
        <div className="admin-card">
          <h3>Criar Novo Perfil</h3>
          {msg && <div className={`admin-msg ${msg.type}`}>{msg.text}</div>}
          
          <form onSubmit={handleRegisterUser}>
            <div className="form-group">
              <label>E-mail (Login)</label>
              <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Senha Provisória</label>
              <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Departamento</label>
              <input type="text" placeholder="Ex: Odontologia" value={newDept} onChange={e => setNewDept(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Nível de Acesso</label>
              <select value={newRole} onChange={e => setNewRole(e.target.value)}>
                <option value="user">Gestor Padrão</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary">Cadastrar Gestor</button>
          </form>
        </div>

        <div className="admin-card">
          <h3>Perfis Existentes</h3>
          {loading ? (
            <p>Carregando...</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>E-mail</th>
                  <th>Departamento</th>
                  <th>Acesso</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map(p => (
                  <tr key={p.id}>
                    <td>{p.email}</td>
                    <td>{p.department || '-'}</td>
                    <td><span className={`badge ${p.role}`}>{p.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
