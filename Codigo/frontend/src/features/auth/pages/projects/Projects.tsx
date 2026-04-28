import '../../styles/Projects.css';
import React, { useState, useEffect, useMemo } from 'react';
import { Sidebar } from '../Sidebar';
import { Header } from '../Header';
import { Input } from '../../componentes/Input';
import { Button } from '../../componentes/Button';
import { Form } from '../../componentes/Form';
import { ModalConfirm } from '../../componentes/ModalConfirm';
import { ModalWarning } from '../../componentes/ModalWarning';
import { Save, X } from 'lucide-react';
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

          {/* Form Section */}
          <Form 
            onSubmit={handleFormSubmit} 
            titulo={editingProject ? "Editar projeto" : "Cadastrar novo projeto"} 
            subtitulo={editingProject ? "Atualize os dados do projeto" : "Adicione os dados do novo projeto"}
          >
            <Input
              label={"NOME DO PROJETO"}
              id={"name"}
              type="text"
              placeholder="Digite o nome do projeto"
              defaultValue={editingProject?.name || ''}
              required
            />

            <div className="form-group">
              <label htmlFor="client_id" className="input-label">CLIENTE</label>
              <select
                id="client_id"
                name="client_id"
                className="input-select"
                defaultValue={editingProject?.client_id || ''}
                required
              >
                <option value="">Selecione um cliente</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label={"CAMINHO DO ARQUIVO"}
              id={"file_path"}
              type="text"
              placeholder="/arquivos/projeto.pdf"
              defaultValue={editingProject?.file_path || ''}
            />

            <div className="button-group">
              <Button
                type='submit'
                className='btn-save'>
                <Save size={16} />
                {editingProject ? 'ATUALIZAR' : 'SALVAR'}
              </Button>

              <Button
                type='button'
                className='btn-cancel'
                onClick={() => {
                  setEditingProject(null);
                  window.location.reload();
                }}>
                <X size={16} />
                CANCELAR
              </Button>
            </div>
          </Form>

          {/* Projects List Section */}
          <div className="projects-section">
            <div className="section-header">
              <div>
                <h2 className="section-title">Projetos Cadastrados</h2>
                <p className="section-subtitle">Gerencie todos os seus projetos</p>
              </div>
            </div>

            <div className="table-card">
              <div className="table-toolbar">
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
              </div>

              <div className="table-scroll">
                <table className="projects-table">
                  <thead>
                    <tr>
                      <th>Nome do Projeto</th>
                      <th>Cliente</th>
                      <th>Arquivo</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={4} className="table-empty">
                          <span className="spinner" /> Carregando projetos...
                        </td>
                      </tr>
                    ) : pageProjects.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="table-empty">Nenhum projeto encontrado.</td>
                      </tr>
                    ) : (
                      pageProjects.map((project) => (
                        <tr key={project.id}>
                          <td>
                            <div className="project-cell">
                              <div className="project-avatar" style={{ background: getAvatarColor(project.id) }}>
                                {getInitials(project.name)}
                              </div>
                              <p className="project-name">{project.name}</p>
                            </div>
                          </td>
                          <td>
                            <span className="client-badge">
                              {project.client?.name ?? '—'}
                            </span>
                          </td>
                          <td>
                            <span className="file-path">
                              {project.file_path ? project.file_path.substring(0, 30) + (project.file_path.length > 30 ? '...' : '') : '—'}
                            </span>
                          </td>
                          <td>
                            <div className="actions-cell">
                              <button 
                                className="action-btn" 
                                title="Editar" 
                                onClick={() => handleEdit(project)}
                              >
                                <IconEdit />
                              </button>
                              <button 
                                className="action-btn action-btn--del" 
                                title="Excluir" 
                                onClick={() => openDeleteModal(project.id)}
                              >
                                <IconTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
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
    </div>
  );
}
