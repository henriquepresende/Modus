import '../../styles/Projects.css';
import React, { useState, useEffect, useMemo } from 'react';
import { Sidebar } from '../Sidebar';
import { Header } from '../Header';
import { Input } from '../../componentes/Input';
import { ModalConfirm } from '../../componentes/ModalConfirm';
import { ModalWarning } from '../../componentes/ModalWarning';
import { API_BASE_URL } from '../../../../config/api.config';
import axiosIns from '../../../services/axios';
import axios from 'axios';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Project {
  id: number;
  name: string;
  client_id: number;
  file_path: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  client?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface Client {
  id: number;
  name: string;
  email: string;
  user_id: number;
  document: string;
  phone: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  avatar?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  '#1a3a5c', '#0369a1', '#374151', '#4f46e5',
  '#0d9488', '#7c3aed', '#b45309', '#065f46',
];

function getInitials(name: string): string {
  return name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase();
}

function getAvatarColor(id: number): string {
  return AVATAR_COLORS[id % AVATAR_COLORS.length];
}

// ─── Icons ────────────────────────────────────────────────────────────────────

const IconSearch = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const IconEdit = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const IconTrash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
  </svg>
);

const IconFilter = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

const PAGE_SIZE = 5;

const MOCK_CLIENTS: Client[] = [
  {
    id: 1,
    name: 'Ana Souza',
    email: 'ana.souza@email.com',
    user_id: 10,
    document: '123.456.789-00',
    phone: '(31) 99999-1111',
    created_at: '2026-04-01 10:00:00',
    updated_at: '2026-04-01 10:00:00',
    deleted_at: null,
  },
  {
    id: 2,
    name: 'Bruno Lima',
    email: 'bruno.lima@email.com',
    user_id: 11,
    document: '987.654.321-00',
    phone: '(31) 98888-2222',
    created_at: '2026-04-02 10:00:00',
    updated_at: '2026-04-02 10:00:00',
    deleted_at: null,
  },
  {
    id: 3,
    name: 'Carla Mendes',
    email: 'carla.mendes@email.com',
    user_id: 12,
    document: '321.654.987-00',
    phone: '(31) 97777-3333',
    created_at: '2026-04-03 10:00:00',
    updated_at: '2026-04-03 10:00:00',
    deleted_at: null,
  },
];

const MOCK_PROJECTS: Project[] = [
  {
    id: 1,
    name: 'Residencial Aurora',
    client_id: 1,
    file_path: '/arquivos/aurora.pdf',
    created_at: '2026-04-10 10:00:00',
    updated_at: '2026-04-10 10:00:00',
    deleted_at: null,
    client: MOCK_CLIENTS[0],
  },
  {
    id: 2,
    name: 'Clínica Horizonte',
    client_id: 2,
    file_path: '/arquivos/horizonte.pdf',
    created_at: '2026-04-11 10:00:00',
    updated_at: '2026-04-11 10:00:00',
    deleted_at: null,
    client: MOCK_CLIENTS[1],
  },
  {
    id: 3,
    name: 'Escritório Central',
    client_id: 3,
    file_path: '/arquivos/escritorio-central.pdf',
    created_at: '2026-04-12 10:00:00',
    updated_at: '2026-04-12 10:00:00',
    deleted_at: null,
    client: MOCK_CLIENTS[2],
  },
  {
    id: 4,
    name: 'Casa Jardim',
    client_id: 1,
    file_path: '/arquivos/casa-jardim.pdf',
    created_at: '2026-04-13 10:00:00',
    updated_at: '2026-04-13 10:00:00',
    deleted_at: null,
    client: MOCK_CLIENTS[0],
  },
];

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [modalWarningIsOpen, setModalWarningIsOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalSubtitle, setModalSubtitle] = useState('');
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isMockData, setIsMockData] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const MOCK_TEAM: TeamMember[] = [
    { id: 1, name: 'Ricardo Mendonça', role: 'ARQUITETO SÊNIOR' },
    { id: 2, name: 'Thiago Arantes', role: 'PROJETISTA PLENO' },
  ];
  const [team, setTeam] = useState<TeamMember[]>(MOCK_TEAM);
  const [selectedTeam, setSelectedTeam] = useState<number[]>(MOCK_TEAM.map(m => m.id));

  // ── Fetch Clients and Projects ────────────────────────────────────────────
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setIsMockData(false);

        // Load clients
        const clientsRes = await fetch(`${API_BASE_URL}/clients`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const clientsData = await clientsRes.json();
        if (!clientsRes.ok) {
          setClients(MOCK_CLIENTS);
          setProjects(MOCK_PROJECTS);
          setIsMockData(true);
          return;
        }
        setClients(clientsData.clients);

        // Load projects
        const projectsRes = await fetch(`${API_BASE_URL}/projects`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const projectsData = await projectsRes.json();
        if (!projectsRes.ok) {
          setClients(MOCK_CLIENTS);
          setProjects(MOCK_PROJECTS);
          setIsMockData(true);
          return;
        }
        setProjects(projectsData.projects || projectsData);
      } catch (err) {
        console.error('Erro ao carregar dados:', err);
        setClients(MOCK_CLIENTS);
        setProjects(MOCK_PROJECTS);
        setIsMockData(true);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // ── Handle Register/Update Submit ─────────────────────────────────────────
  async function handleFormSubmit(data: {
    name: string;
    client_id: string;
    file_path?: string;
  }) {
    try {
      const payload = {
        name: data.name,
        client_id: parseInt(data.client_id),
        file_path: data.file_path || '',
      };

      if (editingProject) {
        // Update
        await axiosIns.put(`/projects/${editingProject.id}`, payload);
        setModalTitle('Projeto atualizado com sucesso!');
        setModalSubtitle('Os dados do projeto foram atualizados');
      } else {
        // Create
        await axiosIns.post('/projects', payload);
        setModalTitle('Projeto criado com sucesso!');
        setModalSubtitle('O novo projeto foi salvo com sucesso');
      }

      setModalWarningIsOpen(true);
      setEditingProject(null);

      // Reload projects
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const mensagem =
          err.response?.data?.message ||
          'Tente novamente daqui a um tempo';

        setModalTitle('Erro ao salvar o projeto');
        setModalSubtitle(mensagem);
        setModalWarningIsOpen(true);
      } else {
        setModalTitle('Houve um erro inesperado');
        setModalSubtitle('Tente novamente daqui a um tempo');
        setModalWarningIsOpen(true);
      }
    }
  }

  function handleAddCollaborator() {
    // simple mock: add a dummy user
    const nextId = team.length + 1;
    const newMember = { id: nextId, name: `Novo Colaborador ${nextId}`, role: 'ARQUITETO' } as TeamMember;
    setTeam((t) => [...t, newMember]);
    setSelectedTeam((s) => [...s, newMember.id]);
  }

  function toggleMember(id: number) {
    setSelectedTeam((s) => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  }

  // ── Search ────────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.client?.name ?? '').toLowerCase().includes(q),
    );
  }, [projects, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageProjects = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setSearch(e.target.value);
    setCurrentPage(1);
  }

  // ── Delete ────────────────────────────────────────────────────────────────
  async function handleDelete(id: number) {
    try {
      const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Erro ao excluir o projeto.');
      }

      setProjects((prev) => prev.filter((p) => p.id !== id));
      setModalTitle('Projeto excluído com sucesso!');
      setModalSubtitle('O projeto foi removido da lista');
      setModalWarningIsOpen(true);
    } catch (err: any) {
      setModalTitle('Erro ao excluir');
      setModalSubtitle(err.message);
      setModalWarningIsOpen(true);
    }
  }

  function openDeleteModal(id: number) {
    setSelectedProjectId(id);
    setModalIsOpen(true);
  }

  function handleEdit(project: Project) {
    setEditingProject(project);
    setShowModal(true);
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="projects-layout">
      <Sidebar />

      <main className="projects-main">
        <Header />

        <div className="projects-content">
          {isMockData && (
            <div className="mock-banner">
              Visualização com dados fictícios temporários até o backend de projetos ficar pronto.
            </div>
          )}

          {/* Projects List Section */}
          <div className="projects-section">
            <div className="section-header">
              <div>
                <h2 className="section-title">Projetos ativos</h2>
                <p className="section-subtitle">Visão geral de projetos em execução</p>
              </div>
            </div>

              <div className="projects-cards-wrap">
                <div className="cards-toolbar">
                  <div className="search-wrap">
                    <IconSearch />
                    <input
                      className="search-input"
                      type="text"
                      placeholder="Buscar por nome ou cliente..."
                      value={search}
                      onChange={handleSearch}
                    />
                  </div>
                  <div className="toolbar-actions">
                    <button className="btn-filter" title="Filtrar projetos"><IconFilter /></button>
                  </div>
                </div>

                <div className="cards-grid">
                  {/* New project card */}
                  <div className="card new-card" onClick={() => setShowModal(true)}>
                    <div className="new-card-inner">+
                      <p>Iniciar novo projeto</p>
                    </div>
                  </div>

                  {loading ? (
                    <div className="card-empty"> <span className="spinner" /> Carregando projetos...</div>
                  ) : pageProjects.length === 0 ? (
                    <div className="card-empty">Nenhum projeto encontrado.</div>
                  ) : (
                    pageProjects.map((project) => (
                      <div key={project.id} className="card project-card">
                        <div className="card-image" style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.15), rgba(0,0,0,0.4)), url('https://picsum.photos/seed/${project.id}/600/360')` }}>
                          <div className="card-location">SOMEWHERE</div>
                          <div className="card-title">{project.name}</div>
                        </div>
                        <div className="card-meta">
                          <div className="avatars">
                            <div className="avatar" style={{ background: getAvatarColor(project.id) }}>{getInitials(project.client?.name ?? 'CL')}</div>
                            <div className="avatar small">{project.client ? project.client.name.split(' ')[0] : ''}</div>
                          </div>
                          <div className="card-meta-info">MOD. 10.12.23</div>
                          <div className="card-actions">
                            <button className="action-icon" onClick={() => handleEdit(project)} title="Editar"><IconEdit /></button>
                            <button className="action-icon" onClick={() => openDeleteModal(project.id)} title="Excluir"><IconTrash /></button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {totalPages > 1 && (
                  <div className="table-footer">
                    <span className="pagination-info">
                      Mostrando{' '}
                      <strong>{filtered.length === 0 ? 0 : pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)}</strong>{' '}
                      de <strong>{filtered.length}</strong> projetos
                    </span>
                    <div className="pagination">
                      <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                        Anterior
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                        <button key={p} className={`page-btn ${p === currentPage ? 'page-btn--active' : ''}`} onClick={() => setCurrentPage(p)}>
                          {p}
                        </button>
                      ))}
                      <button className="page-btn" disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage((p) => p + 1)}>
                        Próximo
                      </button>
                    </div>
                  </div>
                )}
              </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      <ModalConfirm
        isOpen={modalIsOpen}
        onCancel={() => {
          setModalIsOpen(false);
          setSelectedProjectId(null);
        }}
        onConfirm={() => {
          if (selectedProjectId) {
            handleDelete(selectedProjectId);
            setModalIsOpen(false);
            setSelectedProjectId(null);
          }
        }}
        titulo="Deseja realmente excluir este projeto?"
      />

      <ModalWarning 
        isOpen={modalWarningIsOpen} 
        titulo={modalTitle} 
        subtitulo={modalSubtitle} 
        onCancel={() => setModalWarningIsOpen(false)} 
      />

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            
            <div className="modal-title-section">
              <div className="modal-label">GERENCIAMENTO DE FLUXO</div>
              <h2 className="modal-title">NOVO PROJETO</h2>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              handleFormSubmit(Object.fromEntries(formData.entries()) as any);
            }} className="modal-form">
              
              {/* Nome */}
              <Input label={"NOME DO PROJETO"} id={"name"} type="text" placeholder="Ex: Residência Aurora" required />

              {/* Etapas */}
              <div className="section">
                <label className="section-label">ETAPAS DO PROJETO</label>
                <div className="steps-input-group">
                  <input type="text" className="steps-input" placeholder="Default" />
                  <button type="button" className="steps-btn-add">+</button>
                </div>
              </div>

              {/* Cliente e Localização lado a lado */}
              <div className="row-two">
                <div className="form-group">
                  <label htmlFor="client_id" className="input-label">CLIENTE</label>
                  <select id="client_id" name="client_id" className="input-select" required>
                    <option value="">Selecione um cliente</option>
                    {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <Input label={"LOCALIZAÇÃO"} id={"location"} type="text" placeholder="Cidade, Estado" />
              </div>

              {/* Fotos */}
              <div className="section">
                <label className="section-label">FOTOS DO PROJETO</label>
                <div className="dropzone">Arraste e solte a imagem do projeto aqui<br/><span className="dropzone-link">OU CLIQUE PARA SELECIONAR</span></div>
              </div>

              {/* Alocação de Equipe */}
              <div className="section">
                <div className="team-header">
                  <label className="section-label">ALOCAÇÃO DE EQUIPE <span className="selected-count">{selectedTeam.length} selecionados</span></label>
                </div>
                <div className="team-list">
                  {team.map((m) => (
                    <div key={m.id} className={`team-item ${selectedTeam.includes(m.id) ? 'selected' : ''}`} onClick={() => toggleMember(m.id)}>
                      <div className="team-avatar" style={{ background: getAvatarColor(m.id) }}>{m.name.split(' ').map(p=>p[0]).slice(0,2).join('')}</div>
                      <div className="team-info">
                        <div className="team-name">{m.name}</div>
                        <div className="team-role">{m.role}</div>
                      </div>
                      <div className="team-check">{selectedTeam.includes(m.id) ? '✔' : ''}</div>
                    </div>
                  ))}
                </div>
                <button type="button" className="btn-add-collab" onClick={handleAddCollaborator}>+ ADICIONAR COLABORADOR</button>
              </div>

              {/* Botões */}
              <div className="finalize-wrap">
                <button type="submit" className="btn-finalize">FINALIZAR CADASTRO</button>
                <div className="small-action" role="button" tabIndex={0} onClick={() => { /* Implementar salvar como rascunho */ }}>SALVAR COMO RASCUNHO</div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
