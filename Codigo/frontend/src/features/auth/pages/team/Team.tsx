import React, { useState, useMemo, useEffect } from 'react';
import '../../styles/Team.css';
import '../../styles/Projects.css';
import { Sidebar } from '../Sidebar';
import { Header } from '../Header';
import axiosIns from '../../../services/axios';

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
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
}

export const Team: React.FC = () => {
  const [search, setSearch] = useState('');
  const [team, setTeam] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    document_cau: '',
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  useEffect(() => {
    fetchArchitects();
  }, []);

  const fetchArchitects = async () => {
    try {
      const response = await axiosIns.get('/architects');
      setTeam(response.data.architects);
    } catch (error) {
      console.error('Erro ao buscar arquitetos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await axiosIns.post('/architects', formData);
      fetchArchitects();

      setFormData({
        document_cau: '',
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
      });

      setShowModal(false);
    } catch (error: any) {
      console.error('Erro ao criar arquiteto:', error.response?.data);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir?')) return;

    try {
      await axiosIns.delete(`/architects/${id}`);
      fetchArchitects();
    } catch (error) {
      console.error('Erro ao deletar:', error);
    }
  };

  const filteredTeam = useMemo(() => {
    if (!search) return team;
    const q = search.toLowerCase();
    return team.filter(member =>
      member.name.toLowerCase().includes(q) ||
      member.document_cau.toLowerCase().includes(q)
    );
  }, [search, team]);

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

              <div style={{ display: 'flex', gap: '12px', marginLeft: 'auto' }}>
                <div className="search-wrap">
                  <IconSearch />
                  <input
                    className="search-input"
                    placeholder="Buscar..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <button className="btn-save" onClick={() => setShowModal(true)}>
                  ADICIONAR ARQUITETO
                </button>
              </div>
            </div>

            <div className="cards-grid team-grid">
              {loading ? (
                <p>Carregando...</p>
              ) : filteredTeam.length > 0 ? (
                filteredTeam.map((m) => (
                  <div key={m.id} className="card team-card">
                    <div className="team-card-top">
                      <div className="team-avatar-large">
                        <span className="avatar-initials">
                          {getInitials(m.name)}
                        </span>
                      </div>
                    </div>

                    <div className="team-card-body">
                      <h3 className="team-name">{m.name}</h3>
                      <div className="team-code">{m.document_cau}</div>

                      <div className="team-actions">
                        <button className="action-icon small">
                          <IconEdit />
                        </button>

                        <button
                          className="action-icon small"
                          onClick={() => handleDelete(m.id)}
                        >
                          <IconTrash />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p>Nenhum arquiteto encontrado</p>
              )}
            </div>
          </div>
        </div>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2>Novo Arquiteto</h2>

            <form onSubmit={handleSubmit}>
              <input
                name="document_cau"
                placeholder="Documento CAU"
                value={formData.document_cau}
                onChange={handleInputChange}
              />

              <input
                name="name"
                placeholder="Nome"
                value={formData.name}
                onChange={handleInputChange}
              />

              <input
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleInputChange}
              />

              <input
                type="password"
                name="password"
                placeholder="Senha"
                value={formData.password}
                onChange={handleInputChange}
              />

              <input
                type="password"
                name="password_confirmation"
                placeholder="Confirmar senha"
                value={formData.password_confirmation}
                onChange={handleInputChange}
              />

              <div className="modal-actions">
                <button type="submit" className="btn-save">SALVAR</button>
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>
                  CANCELAR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Team;