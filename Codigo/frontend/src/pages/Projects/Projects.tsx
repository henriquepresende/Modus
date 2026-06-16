import './Projects.css';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ModalConfirm } from '../../components/ModalConfirm/ModalConfirm';
import { ModalWarning } from '../../components/ModalWarning/ModalWarning';
import { API_BASE_URL } from '../../config/api.config';
import axiosIns from '../../services/axios';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Project {
  id: number;
  name: string;
  client_id: number;
  foto_path?: string;
  address_id?: number;
  address?: Address;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  client?: { id: number; name: string; email: string };
  architects?: Architect[];
}

export interface Address {
  id?: number;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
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

export interface Architect {
  id: number;
  name: string;
  email: string;
  document_cau: string;
  user?: {
    id: number;
    name: string;
    email: string;
    foto_path: string | null;
  };
}

export interface Step {
  id?: string;
  name: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const AVATAR_COLORS = ['#1a3a5c', '#0369a1', '#374151', '#4f46e5', '#0d9488', '#7c3aed', '#b45309', '#065f46'];
const getColor = (id: number) => AVATAR_COLORS[id % AVATAR_COLORS.length];
const getInitials = (name: string) => name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();

// ─── Icons ────────────────────────────────────────────────────────────────────

const IcoEdit = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const IcoTrash = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
  </svg>
);

const IcoTrashSmall = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
  </svg>
);

// ─── Mock Data ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 5;

const MOCK_CLIENTS: Client[] = [
  { id: 1, name: 'Ana Souza', email: 'ana@email.com', user_id: 10, document: '', phone: '', created_at: '', updated_at: '', deleted_at: null },
  { id: 2, name: 'Bruno Lima', email: 'bruno@email.com', user_id: 11, document: '', phone: '', created_at: '', updated_at: '', deleted_at: null },
  { id: 3, name: 'Carla Mendes', email: 'carla@email.com', user_id: 12, document: '', phone: '', created_at: '', updated_at: '', deleted_at: null },
];

const MOCK_PROJECTS: Project[] = [
  { id: 10, name: 'Residência Vale do Sol', client_id: 1, created_at: '', updated_at: '', deleted_at: null, client: MOCK_CLIENTS[0] },
  { id: 42, name: 'Centro Empresarial Nexus', client_id: 2, created_at: '', updated_at: '', deleted_at: null, client: MOCK_CLIENTS[1] },
  { id: 73, name: 'Hotel Boutique Horizon', client_id: 3, created_at: '', updated_at: '', deleted_at: null, client: MOCK_CLIENTS[2] },
  { id: 25, name: 'Sala de estar', client_id: 1, created_at: '', updated_at: '', deleted_at: null, client: MOCK_CLIENTS[0] },
  { id: 58, name: 'Sede Tech Flow', client_id: 2, created_at: '', updated_at: '', deleted_at: null, client: MOCK_CLIENTS[1] },
];

// ─── Component ────────────────────────────────────────────────────────────────

export function Projects() {
  // list state
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [architects, setArchitects] = useState<Architect[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterClient, setFilterClient] = useState<number | ''>('');
  const [sortOrder, setSortOrder] = useState<'recent' | 'oldest' | 'az' | 'za'>('recent');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isMock, setIsMock] = useState(false);
  const navigate = useNavigate();

  // delete confirm
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // warning
  const [warnOpen, setWarnOpen] = useState(false);
  const [warnTitle, setWarnTitle] = useState('');
  const [warnSub, setWarnSub] = useState('');

  // create/edit modal
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // form state — address
  const [addr, setAddr] = useState<Address>({ logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '', cep: '' });

  // form state — team
  const [selectedTeam, setSelectedTeam] = useState<number[]>([]);

  // form state — steps
  const [steps, setSteps] = useState<Step[]>([]);
  const [stepInput, setStepInput] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);
  const [fotoName, setFotoName] = useState<string | null>(null);

  // ── Load ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        setLoading(true); setIsMock(false);
        const h = { Authorization: `Bearer ${localStorage.getItem('token')}` };
        const [cr, pr, ar] = await Promise.all([
          fetch(`${API_BASE_URL}/clients`, { headers: h }),
          fetch(`${API_BASE_URL}/projects`, { headers: h }),
          fetch(`${API_BASE_URL}/architects`, { headers: h }),
        ]);
        if (!cr.ok || !pr.ok) throw new Error();
        setClients((await cr.json()).clients);
        const pd = await pr.json();
        setProjects(pd.projects || pd);
        if (ar.ok) setArchitects((await ar.json()).architects || []);
      } catch {
        setClients(MOCK_CLIENTS);
        setProjects(MOCK_PROJECTS);
        setIsMock(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // ── Open modal helpers ───────────────────────────────────────────────────────
  function openCreate() {
    setEditingProject(null);
    setAddr({ logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '', cep: '' });
    setSelectedTeam([]);
    setSteps([]);
    setStepInput('');
    setFotoName(null);
    setShowModal(true);
  }

  function openEdit(p: Project) {
    setEditingProject(p);
    setAddr(p.address ?? { logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '', cep: '' });
    setSelectedTeam(p.architects?.map(a => a.id) ?? []);
    setSteps([]);
    setStepInput('');
    setFotoName(null);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingProject(null);
  }

  // ── Steps handlers ───────────────────────────────────────────────────────────
  function addStep() {
    if (stepInput.trim().length === 0) return;

    setSteps(prev => [...prev, {
      id: `temp-${Date.now()}`,
      name: stepInput
    }]);
    setStepInput('');
  }

  function removeStep(stepId: string | undefined) {
    setSteps(prev => prev.filter(s => s.id !== stepId));
  }

  function handleStepKeyPress(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addStep();
    }
  }

  // ── Submit ───────────────────────────────────────────────────────────────────
  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (selectedTeam.length === 0) {
      setWarnTitle('Atenção');
      setWarnSub('Selecione ao menos um arquiteto.');
      setWarnOpen(true);
      return;
    }

    setSubmitting(true);

    try {
      const form = e.currentTarget;
      const fd = new FormData();

      // dados básicos
      fd.append('name', (form.elements.namedItem('name') as HTMLInputElement).value);
      fd.append('client_id', (form.elements.namedItem('client_id') as HTMLSelectElement).value);

      // endereço
      fd.append('logradouro', addr.logradouro);
      fd.append('numero', addr.numero);
      fd.append('complemento', addr.complemento ?? '');
      fd.append('bairro', addr.bairro);
      fd.append('cidade', addr.cidade);
      fd.append('estado', addr.estado);
      fd.append('cep', addr.cep);

      // arquitetos
      selectedTeam.forEach(id => {
        fd.append('architects[]', String(id));
      });

      const fotoFile = fileRef.current?.files?.[0];
      if (fotoFile) {
        fd.append('foto', fotoFile);
      }

      let projectId: number;

      if (editingProject) {
        fd.append('_method', 'PUT');
        const res = await axiosIns.post(`/projects/${editingProject.id}`, fd);
        projectId = editingProject.id;
        setWarnTitle('Projeto atualizado!');
        setWarnSub('Dados atualizados com sucesso.');
      } else {
        const res = await axiosIns.post('/projects', fd);
        projectId = res.data.project?.id || res.data.id;
        setWarnTitle('Projeto criado!');
        setWarnSub('Novo projeto salvo com sucesso.');
      }

      // ── Criar etapas ─────────────────────────────────────────────────────
      if (steps.length > 0 && projectId) {
        try {
          for (const step of steps) {
            if (!step.id?.startsWith('temp-')) continue; // skip if already exists

            await axiosIns.post(`/projects/${projectId}/steps`, {
              name: step.name
            });
          }
        } catch (stepErr) {
          console.error('Erro ao criar etapas:', stepErr);
          // Continue mesmo se falhar, pois o projeto já foi criado
        }
      }

      setWarnOpen(true);
      closeModal();
      setTimeout(() => window.location.reload(), 1500);

    } catch (err: any) {
      setWarnTitle('Erro ao salvar');
      setWarnSub(
        err.response?.data?.message ||
        JSON.stringify(err.response?.data?.errors) ||
        'Tente novamente.'
      );
      setWarnOpen(true);
    } finally {
      setSubmitting(false);
    }
  }

  // ── Delete ───────────────────────────────────────────────────────────────────
  async function handleDelete(id: number) {
    try {
      const r = await fetch(`${API_BASE_URL}/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.message || 'Erro ao excluir.'); }
      setProjects(prev => prev.filter(p => p.id !== id));
      setWarnTitle('Projeto excluído!'); setWarnSub('O projeto foi removido da lista.');
    } catch (err: any) { setWarnTitle('Erro ao excluir'); setWarnSub(err.message); }
    setWarnOpen(true);
  }

  function openDeleteModal(id: number) { setSelectedId(id); setModalIsOpen(true); }
  function toggleMember(id: number) { setSelectedTeam(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]); }

  // ── Pagination / filter ──────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...projects];

    const q = search.toLowerCase();
    if (q) result = result.filter(p =>
      p.name.toLowerCase().includes(q) || (p.client?.name ?? '').toLowerCase().includes(q)
    );

    if (filterClient !== '') result = result.filter(p => p.client_id === filterClient);

    result.sort((a, b) => {
      if (sortOrder === 'recent') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortOrder === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortOrder === 'az') return a.name.localeCompare(b.name, 'pt-BR');
      if (sortOrder === 'za') return b.name.localeCompare(a.name, 'pt-BR');
      return 0;
    });

    return result;
  }, [projects, search, filterClient, sortOrder]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  function cardLocation(p: Project) {
    if (p.address) return `${p.address.cidade.toUpperCase()}, ${p.address.estado.toUpperCase()}`;
    return 'SOMEWHERE';
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  return (

    <>
      <div className="projects-content">
        {isMock && <div className="mock-banner">Visualização com dados fictícios — backend ainda não disponível.</div>}

        {/* Header row */}
        <div className="page-header-row">
          <div>
            <h2 className="page-title">Projetos ativos</h2>
            <p className="page-subtitle">Visão geral de projetos em execução</p>
          </div>
          <button className={`btn-filtros ${showFilters ? 'btn-filtros--active' : ''}`} onClick={() => setShowFilters(f => !f)}>
            FILTROS {(filterClient !== '' || sortOrder !== 'recent') && <span className="filter-dot" />}
          </button>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="filter-panel">
            <div className="filter-group">
              <label className="filter-label">CLIENTE</label>
              <select
                className="filter-select"
                value={filterClient}
                onChange={e => { setFilterClient(e.target.value === '' ? '' : Number(e.target.value)); setCurrentPage(1); }}
              >
                <option value="">Todos os clientes</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">ORDENAR POR</label>
              <div className="filter-sort-btns">
                {([
                  { value: 'recent', label: 'Mais recentes' },
                  { value: 'oldest', label: 'Mais antigos' },
                  { value: 'az', label: 'A → Z' },
                  { value: 'za', label: 'Z → A' },
                ] as const).map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`filter-sort-btn ${sortOrder === opt.value ? 'filter-sort-btn--active' : ''}`}
                    onClick={() => { setSortOrder(opt.value); setCurrentPage(1); }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {(filterClient !== '' || sortOrder !== 'recent') && (
              <button
                type="button"
                className="filter-clear"
                onClick={() => { setFilterClient(''); setSortOrder('recent'); setCurrentPage(1); }}
              >
                Limpar filtros
              </button>
            )}
          </div>
        )}

        {/* Grid */}
        <div className="cards-grid">
          {loading ? (
            <div className="grid-empty"><span className="spinner" />Carregando projetos...</div>
          ) : pageItems.length === 0 ? (
            <div className="grid-empty">Nenhum projeto encontrado.</div>
          ) : pageItems.map(project => (
            <div key={project.id} className="card-slot">
              <div
                className="project-card"
                onClick={() => navigate(`/projects/${project.id}/tasks`)}
              >
                {project.foto_path ? (
                  <>
                    <div className="card-bg" style={{ backgroundImage: `url('${API_BASE_URL.replace('/api', '')}/storage/${project.foto_path}')` }} />
                    <div className="card-text">
                      <div className="card-location">{cardLocation(project)}</div>
                      <div className="card-title">{project.name}</div>
                    </div>
                  </>
                ) : (
                  <div className="card-no-photo">
                    <div className="card-no-photo-icon">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                    </div>
                    <div className="card-no-photo-name">{project.name}</div>
                    <div className="card-no-photo-location">{cardLocation(project)}</div>
                  </div>
                )}
              </div>

              <div className="card-meta">
                <div className="avatars">
                  {(() => {
                    const archs = project.architects ?? [];
                    const visible = archs.slice(0, 3);
                    const extra = archs.length - visible.length;
                    return (
                      <>
                        {visible.length === 0 ? (
                          <div className="av" style={{ background: '#c8cee6' }} title="Sem arquitetos">
                            <div className="av-initials" style={{ color: '#7a88b0', fontSize: '0.7rem' }}>?</div>
                          </div>
                        ) : (
                          visible.map((a, i) => {
                            const fotoUrl = a.user?.foto_path
                              ? `${API_BASE_URL.replace('/api', '')}/storage/${a.user.foto_path}`
                              : null;
                            return (
                              <div key={a.id} className="av" title={a.name} style={{ zIndex: visible.length - i }}>
                                {fotoUrl && (
                                  <img
                                    src={fotoUrl}
                                    alt={a.name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0, borderRadius: '50%' }}
                                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                  />
                                )}
                                <div className="av-initials" style={{ background: getColor(a.id), position: 'absolute', inset: 0, zIndex: fotoUrl ? -1 : 0 }}>
                                  {getInitials(a.name)}
                                </div>
                              </div>
                            );
                          })
                        )}
                        {extra > 0 && <div className="av-badge">+{extra}</div>}
                      </>
                    );
                  })()}
                </div>
                <span className="card-date">
                  MOD. {project.updated_at
                    ? new Date(project.updated_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }).replace(/\//g, '.')
                    : '--'}
                </span>
                <div className="card-actions" onClick={e => e.stopPropagation()}>
                  <button className="card-action-btn" onClick={() => openEdit(project)}><IcoEdit /></button>
                  <button className="card-action-btn card-action-btn--del" onClick={() => openDeleteModal(project.id)}><IcoTrash /></button>
                </div>
              </div>
            </div>
          ))}

          {!loading && (
            <div className="new-card-slot">
              <div className="new-card" onClick={openCreate}>
                <div className="new-card-plus">+</div>
                <span className="new-card-label">Iniciar novo projeto</span>
              </div>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="pag-row">
            <span className="pag-info">Mostrando <strong>{pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)}</strong> de <strong>{filtered.length}</strong></span>
            <div className="pagination">
              <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} className={`page-btn ${p === currentPage ? 'page-btn--active' : ''}`} onClick={() => setCurrentPage(p)}>{p}</button>
              ))}
              <button className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>›</button>
            </div>
          </div>
        )}
      </div>


      {/* ── Confirm delete ──────────────────────────────────────────────────── */}
      <ModalConfirm
        isOpen={modalIsOpen}
        titulo="Deseja realmente excluir este projeto?"
        onCancel={() => { setModalIsOpen(false); setSelectedId(null); }}
        onConfirm={() => { if (selectedId) handleDelete(selectedId); setModalIsOpen(false); setSelectedId(null); }}
      />
      <ModalWarning isOpen={warnOpen} titulo={warnTitle} subtitulo={warnSub} onCancel={() => setWarnOpen(false)} />

      {/* ── Create / Edit modal ─────────────────────────────────────────────── */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>×</button>
            <div className="modal-eyebrow">GERENCIAMENTO DE FLUXO</div>
            <h2 className="modal-heading">{editingProject ? 'EDITAR PROJETO' : 'NOVO PROJETO'}</h2>

            <form className="modal-form" onSubmit={handleFormSubmit}>

              {/* Nome */}
              <div className="form-group">
                <label className="form-label" htmlFor="name">NOME DO PROJETO</label>
                <input id="name" name="name" className="form-input" type="text" placeholder="Ex: Residência Aurora" defaultValue={editingProject?.name ?? ''} required />
              </div>

              {/* Cliente */}
              <div className="form-group">
                <label className="form-label" htmlFor="client_id">CLIENTE</label>
                <select id="client_id" name="client_id" className="form-select" defaultValue={editingProject?.client_id ?? ''} required>
                  <option value="">Selecione um cliente</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              {/* ── Endereço ────────────────────────────────────────────── */}
              <div className="form-section-title">ENDEREÇO</div>

              <div className="row-two">
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">LOGRADOURO</label>
                  <input className="form-input" placeholder="Rua, Av, Alameda..." value={addr.logradouro} onChange={e => setAddr(a => ({ ...a, logradouro: e.target.value }))} required />
                </div>
              </div>

              <div className="row-three">
                <div className="form-group">
                  <label className="form-label">NÚMERO</label>
                  <input className="form-input" placeholder="123" value={addr.numero} onChange={e => setAddr(a => ({ ...a, numero: e.target.value }))} required />
                </div>
                <div className="form-group" style={{ gridColumn: '2 / 4' }}>
                  <label className="form-label">COMPLEMENTO</label>
                  <input className="form-input" placeholder="Apto, Sala..." value={addr.complemento ?? ''} onChange={e => setAddr(a => ({ ...a, complemento: e.target.value }))} />
                </div>
              </div>

              <div className="row-two">
                <div className="form-group">
                  <label className="form-label">BAIRRO</label>
                  <input className="form-input" placeholder="Centro" value={addr.bairro} onChange={e => setAddr(a => ({ ...a, bairro: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">CEP</label>
                  <input className="form-input" placeholder="00000-000" value={addr.cep} onChange={e => setAddr(a => ({ ...a, cep: e.target.value }))} required />
                </div>
              </div>

              <div className="row-two">
                <div className="form-group">
                  <label className="form-label">CIDADE</label>
                  <input className="form-input" placeholder="Belo Horizonte" value={addr.cidade} onChange={e => setAddr(a => ({ ...a, cidade: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">ESTADO (UF)</label>
                  <input className="form-input" placeholder="MG" maxLength={2} value={addr.estado} onChange={e => setAddr(a => ({ ...a, estado: e.target.value.toUpperCase() }))} required />
                </div>
              </div>

              {/* ── Foto ────────────────────────────────────────────────── */}
              <div>
                <span className="section-label-sm">FOTO DO PROJETO</span>
                <div className="dropzone" onClick={() => fileRef.current?.click()}>
                  {fotoName ? (
                    <span style={{ color: 'var(--accent)', fontWeight: 600 }}>
                      ✓ {fotoName}
                    </span>
                  ) : editingProject?.foto_path ? (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      Foto atual: {editingProject.foto_path.split('/').pop()}<br />
                      <span className="dropzone-link" style={{ display: 'inline' }}>CLIQUE PARA SUBSTITUIR</span>
                    </span>
                  ) : (
                    <>
                      Arraste e solte a imagem aqui
                      <span className="dropzone-link">OU CLIQUE PARA SELECIONAR</span>
                    </>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    name="foto"
                    accept="image/jpeg,image/png,image/jpg"
                    style={{ display: 'none' }}
                    onChange={e => setFotoName(e.target.files?.[0]?.name ?? null)}
                  />
                </div>
              </div>

              {/* ── Etapas ──────────────────────────────────────────────── */}
              <div>
                <div className="team-header">
                  <span className="section-label-sm" style={{ marginBottom: 0 }}>ETAPAS DO PROJETO</span>
                  <span className="team-count">{steps.length} criadas</span>
                </div>
                <div style={{ height: 10 }} />

                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ex: Projeto executivo, Obra civil..."
                    value={stepInput}
                    onChange={e => setStepInput(e.target.value)}
                    onKeyPress={handleStepKeyPress}
                    style={{ margin: 0, flex: 1 }}
                  />
                  <button
                    type="button"
                    onClick={addStep}
                    style={{
                      padding: '8px 16px',
                      background: 'var(--accent)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.82rem'
                    }}
                  >
                    ADICIONAR
                  </button>
                </div>

                {steps.length > 0 ? (
                  <div className="team-list" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    {steps.map((step, idx) => (
                      <div
                        key={step.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px',
                          borderRadius: '6px',
                          background: 'var(--surface-secondary)',
                          marginBottom: '8px'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                          <div style={{
                            width: '28px',
                            height: '28px',
                            background: 'var(--accent)',
                            color: 'white',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.82rem',
                            fontWeight: 600
                          }}>
                            {idx + 1}
                          </div>
                          <span style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                            {step.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeStep(step.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--danger, #ef4444)',
                            padding: '4px 8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                          title="Remover etapa"
                        >
                          <IcoTrashSmall />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>
                    Nenhuma etapa adicionada ainda.
                  </p>
                )}
              </div>

              {/* ── Equipe ──────────────────────────────────────────────── */}
              <div>
                <div className="team-header">
                  <span className="section-label-sm" style={{ marginBottom: 0 }}>ALOCAÇÃO DE EQUIPE</span>
                  <span className="team-count">{selectedTeam.length} selecionados</span>
                </div>
                <div style={{ height: 10 }} />
                {architects.length === 0 ? (
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>
                    Nenhum arquiteto cadastrado.
                  </p>
                ) : (
                  <div className="team-list">
                    {architects.map(a => (
                      <div
                        key={a.id}
                        className={`team-item ${selectedTeam.includes(a.id) ? 'selected' : ''}`}
                        onClick={() => toggleMember(a.id)}
                      >
                        <div className="team-av" style={{ background: getColor(a.id) }}>{getInitials(a.name)}</div>
                        <div className="team-info">
                          <div className="team-name">{a.name}</div>
                          <div className="team-role">{a.document_cau}</div>
                        </div>
                        <div className="team-check">{selectedTeam.includes(a.id) ? '✔' : ''}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Finalizar ───────────────────────────────────────────── */}
              <div className="finalize-wrap">
                <button type="submit" className="btn-finalize" disabled={submitting}>
                  {submitting ? 'Salvando...' : 'FINALIZAR CADASTRO'}
                </button>
                <button type="button" className="btn-draft" onClick={closeModal}>CANCELAR</button>
              </div>

            </form>
          </div>
        </div>
      )}
    </>

  );
}