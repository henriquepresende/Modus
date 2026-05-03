import React, { useState, useMemo } from 'react';
import '../../styles/Team.css';
import '../../styles/Projects.css';
import { Sidebar } from '../Sidebar';
import { Header } from '../Header';

function IconEdit() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

const MOCK_TEAM = [
  { id: 1, name: 'Beatriz Valença', code: '135467-0', avatarSeed: 11, allocations: ['Residência Vertical SP','Parque da Orla'] },
  { id: 2, name: 'Marco Aurélio', code: '345678-0', avatarSeed: 22, allocations: ['Residência Vertical SP','Parque da Orla'] },
  { id: 3, name: 'Heloísa Mendes', code: 'A34567-3', avatarSeed: 33, allocations: ['Residência Vertical SP','Parque da Orla'] },
  { id: 4, name: 'Rafael Costa', code: 'AB5967-0', avatarSeed: 44, allocations: ['Residência Vertical SP','Parque da Orla'] },
  { id: 5, name: 'Juliana Paiva', code: '85765-0', avatarSeed: 55, allocations: ['Residência Vertical SP','Parque da Orla'] },
];

function getInitials(name: string) {
  return name.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase();
}

export const Team: React.FC = () => {
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    document: '',
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Novo arquiteto:', formData);
    // Aqui você pode fazer uma chamada à API para salvar
    setFormData({ document: '', name: '', email: '', password: '', confirmPassword: '' });
    setShowModal(false);
  };

  const filteredTeam = useMemo(() => {
    if (!search) return MOCK_TEAM;
    const q = search.toLowerCase();
    return MOCK_TEAM.filter(member =>
      member.name.toLowerCase().includes(q) ||
      member.code.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="projects-layout">
      <Sidebar />
      <main className="projects-main">
        <Header />
        <div className="projects-content">
          <div className="projects-section">
            <div className="section-header">
              <div>
                <h2 className="section-title">Arquitetos da equipe</h2>
                <p className="section-subtitle">Visão geral de todos os membros da equipe</p>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginLeft: 'auto' }}>
                <div className="search-wrap">
                  <IconSearch />
                  <input
                    className="search-input"
                    type="text"
                    placeholder="Buscar por nome ou código..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <button className="btn-save" onClick={() => setShowModal(true)}>ADICIONAR ARQUITETO</button>
              </div>
            </div>

            <div className="cards-grid team-grid">
              {filteredTeam.length > 0 ? (
                filteredTeam.map((m) => (
                  <div key={m.id} className="card team-card">
                    <div className="team-card-top">
                      <div className="team-avatar-large" style={{ backgroundImage: `url(https://picsum.photos/seed/${m.avatarSeed}/80/80)` }}>
                        <span className="avatar-initials">{getInitials(m.name)}</span>
                      </div>
                    </div>
                    <div className="team-card-body">
                      <h3 className="team-name">{m.name}</h3>
                      <div className="team-code">{m.code}</div>
                      <div className="allocations">
                        {m.allocations.map((a, i) => (
                          <span key={i} className="alloc-tag">{a}</span>
                        ))}
                      </div>
                      <div className="team-actions">
                        <button className="action-icon small" title="Editar"><IconEdit /></button>
                        <button className="action-icon small" title="Excluir"><IconTrash /></button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  Nenhum arquiteto encontrado.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modal Adicionar Arquiteto */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-primary)', fontStyle: 'italic' }}>
              Novo Arquiteto
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '32px', fontStyle: 'italic' }}>
              Preencha os dados essenciais do arquiteto
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#999999', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  DOCUMENTO CAU
                </label>
                <input
                  type="text"
                  name="document"
                  placeholder="000.000.000-00"
                  value={formData.document}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    background: '#ffffff',
                    fontSize: '14px',
                    color: '#000000',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#999999', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  NOME
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="Digite o nome completo"
                  value={formData.name}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    background: '#ffffff',
                    fontSize: '14px',
                    color: '#000000',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#999999', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  E-MAIL
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="exemplo@email.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    background: '#ffffff',
                    fontSize: '14px',
                    color: '#000000',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#999999', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  CHAVE DE ACESSO (SENHA)
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    background: '#ffffff',
                    fontSize: '14px',
                    color: '#000000',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#999999', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  CONFIRMAR SENHA
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    background: '#ffffff',
                    fontSize: '14px',
                    color: '#000000',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
                <button type="submit" className="btn-save" style={{ width: '100%' }}>
                  💾 SALVAR
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '12px',
                    background: 'transparent',
                    border: 'none',
                    color: '#999999',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}
                >
                  CANCELAR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Team;
