import '../../styles/Projects.css';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Sidebar } from '../Sidebar';
import { Header } from '../Header';
import { ModalConfirm } from '../../componentes/ModalConfirm';
import { ModalWarning } from '../../componentes/ModalWarning';
import { API_BASE_URL } from '../../../../config/api.config';
import axiosIns from '../../../services/axios';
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

// Etapas existentes (vindas do backend)
export interface ExistingTask {
  id: number;
  name: string;
  date_start: string;
  date_end: string;
  status?: string;
}

export interface ExistingStep {
  id: number;
  name: string;
  tasks: ExistingTask[];
}

// Etapa (Step) — criada localmente no form antes de salvar
export interface StepDraft {
  key: string;       // id local temporário (uuid)
  name: string;
  tasks: TaskDraft[];
}

export interface TaskDraft {
  key: string;
  name: string;
  date_start: string;
  date_end: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const AVATAR_COLORS = ['#1a3a5c','#0369a1','#374151','#4f46e5','#0d9488','#7c3aed','#b45309','#065f46'];
const getColor = (id: number) => AVATAR_COLORS[id % AVATAR_COLORS.length];
const getInitials = (name: string) => name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
const uid = () => Math.random().toString(36).slice(2);
function avatarUrl(seed: string) {
  return `https://api.dicebear.com/7.x/thumbs/svg?seed=${encodeURIComponent(seed)}&backgroundColor=0369a1,4f46e5,0d9488,7c3aed&backgroundType=gradientLinear&shapeColor=ffffff`;
}

// ─── Icons ────────────────────────────────────────────────────────────────────

const IcoEdit = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const IcoTrash = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const IcoChevron = ({ open }: { open: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
    style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);
const IcoPlus = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

// ─── Mock Data ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 5;

const MOCK_CLIENTS: Client[] = [
  { id: 1, name: 'Ana Souza',    email: 'ana@email.com',   user_id: 10, document: '', phone: '', created_at: '', updated_at: '', deleted_at: null },
  { id: 2, name: 'Bruno Lima',   email: 'bruno@email.com', user_id: 11, document: '', phone: '', created_at: '', updated_at: '', deleted_at: null },
  { id: 3, name: 'Carla Mendes', email: 'carla@email.com', user_id: 12, document: '', phone: '', created_at: '', updated_at: '', deleted_at: null },
];

const MOCK_PROJECTS: Project[] = [
  { id: 10, name: 'Residência Vale do Sol',   client_id: 1, created_at: '', updated_at: '', deleted_at: null, client: MOCK_CLIENTS[0] },
  { id: 42, name: 'Centro Empresarial Nexus', client_id: 2, created_at: '', updated_at: '', deleted_at: null, client: MOCK_CLIENTS[1] },
  { id: 73, name: 'Hotel Boutique Horizon',   client_id: 3, created_at: '', updated_at: '', deleted_at: null, client: MOCK_CLIENTS[2] },
  { id: 25, name: 'Sala de estar',            client_id: 1, created_at: '', updated_at: '', deleted_at: null, client: MOCK_CLIENTS[0] },
  { id: 58, name: 'Sede Tech Flow',           client_id: 2, created_at: '', updated_at: '', deleted_at: null, client: MOCK_CLIENTS[1] },
];

// ─── Component ────────────────────────────────────────────────────────────────

export function Projects() {
  // list state
  const [projects,       setProjects]       = useState<Project[]>([]);
  const [clients,        setClients]        = useState<Client[]>([]);
  const [architects,     setArchitects]     = useState<Architect[]>([]);
  const [loading,        setLoading]        = useState(true);
  const [search,         setSearch]         = useState('');
  const [filterClient,   setFilterClient]   = useState<number | ''>('');
  const [sortOrder,      setSortOrder]      = useState<'recent' | 'oldest' | 'az' | 'za'>('recent');
  const [showFilters,    setShowFilters]    = useState(false);
  const [currentPage,    setCurrentPage]    = useState(1);
  const [isMock,         setIsMock]         = useState(false);
  const navigate = useNavigate();
  // delete confirm
  const [modalIsOpen,    setModalIsOpen]    = useState(false);
  const [selectedId,     setSelectedId]     = useState<number | null>(null);

  // warning
  const [warnOpen,       setWarnOpen]       = useState(false);
  const [warnTitle,      setWarnTitle]      = useState('');
  const [warnSub,        setWarnSub]        = useState('');

  // create/edit modal
  const [showModal,      setShowModal]      = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [submitting,     setSubmitting]     = useState(false);

  // form state — address
  const [addr, setAddr] = useState<Address>({ logradouro:'', numero:'', complemento:'', bairro:'', cidade:'', estado:'', cep:'' });

  // form state — team
  const [selectedTeam, setSelectedTeam] = useState<number[]>([]);

  // etapas existentes do backend (somente no edit)
  const [existingSteps,  setExistingSteps]  = useState<ExistingStep[]>([]);
  const [loadingSteps,   setLoadingSteps]   = useState(false);

  // form state — steps/tasks drafts (novas etapas a criar)
  const [steps, setSteps] = useState<StepDraft[]>([]);
  const [newStepName, setNewStepName] = useState('');
  const [expandedStep, setExpandedStep] = useState<string | null>(null);
  const [newTaskName,  setNewTaskName]  = useState('');
  const [newTaskStart, setNewTaskStart] = useState('');
  const [newTaskEnd,   setNewTaskEnd]   = useState('');

  const fileRef = useRef<HTMLInputElement>(null);
  const [fotoName, setFotoName] = useState<string | null>(null);

  // ── Load ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        setLoading(true); setIsMock(false);
        const h = { Authorization: `Bearer ${localStorage.getItem('token')}` };
        const [cr, pr, ar] = await Promise.all([
          fetch(`${API_BASE_URL}/clients`,    { headers: h }),
          fetch(`${API_BASE_URL}/projects`,   { headers: h }),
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
    setAddr({ logradouro:'', numero:'', complemento:'', bairro:'', cidade:'', estado:'', cep:'' });
    setSelectedTeam([]);
    setExistingSteps([]);
    setSteps([]);
    setNewStepName('');
    setExpandedStep(null);
    setFotoName(null);
    setShowModal(true);
  }

  async function openEdit(p: Project) {
    // resetar estado antes de abrir
    setEditingProject(p);
    setAddr(p.address ?? { logradouro:'', numero:'', complemento:'', bairro:'', cidade:'', estado:'', cep:'' });
    setSelectedTeam(p.architects?.map(a => a.id) ?? []);
    setSteps([]);
    setNewStepName('');
    setExpandedStep(null);
    setExistingSteps([]);
    setFotoName(null);
    setLoadingSteps(true);
    setShowModal(true);

    // buscar etapas do projeto no backend
    try {
      const h = { Authorization: `Bearer ${localStorage.getItem('token')}` };

      const sr = await fetch(`${API_BASE_URL}/projects/${p.id}/steps`, { headers: h });
      if (!sr.ok) {
        console.warn('[Steps] falhou:', sr.status, await sr.text());
        return;
      }
      const sd = await sr.json();
      const rawSteps: Array<{ id: number; name: string }> = sd.steps || [];

      if (rawSteps.length === 0) {
        setExistingSteps([]);
        return;
      }

      // buscar tarefas de cada etapa em paralelo
      const stepsWithTasks: ExistingStep[] = await Promise.all(
        rawSteps.map(async (step) => {
          try {
            const tr = await fetch(`${API_BASE_URL}/steps/${step.id}/tasks`, { headers: h });
            const td = tr.ok ? await tr.json() : { tasks: [] };
            return { id: step.id, name: step.name, tasks: td.tasks || [] };
          } catch {
            return { id: step.id, name: step.name, tasks: [] };
          }
        })
      );
      setExistingSteps(stepsWithTasks);
    } catch (e) {
      console.error('[Steps] erro:', e);
      setExistingSteps([]);
    } finally {
      setLoadingSteps(false);
    }
  }

  function closeModal() {
    setShowModal(false);
    setEditingProject(null);
  }

  // ── Steps helpers ────────────────────────────────────────────────────────────
  function addStep() {
    const name = newStepName.trim();
    if (!name) return;
    const s: StepDraft = { key: uid(), name, tasks: [] };
    setSteps(prev => [...prev, s]);
    setNewStepName('');
    setExpandedStep(s.key);
  }

  function removeStep(key: string) {
    setSteps(prev => prev.filter(s => s.key !== key));
    if (expandedStep === key) setExpandedStep(null);
  }

  function addTask(stepKey: string) {
    const name = newTaskName.trim();
    if (!name || !newTaskStart || !newTaskEnd) return;
    const task: TaskDraft = { key: uid(), name, date_start: newTaskStart, date_end: newTaskEnd };
    setSteps(prev => prev.map(s => s.key === stepKey ? { ...s, tasks: [...s.tasks, task] } : s));
    setNewTaskName(''); setNewTaskStart(''); setNewTaskEnd('');
  }

  function removeTask(stepKey: string, taskKey: string) {
    setSteps(prev => prev.map(s => s.key === stepKey ? { ...s, tasks: s.tasks.filter(t => t.key !== taskKey) } : s));
  }

  async function deleteExistingStep(stepId: number) {
    if (!editingProject) return;
    try {
      await axiosIns.delete(`/projects/${editingProject.id}/steps/${stepId}`);
      setExistingSteps(prev => prev.filter(s => s.id !== stepId));
      if (expandedStep === `existing-${stepId}`) setExpandedStep(null);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setWarnTitle('Erro ao excluir etapa');
        setWarnSub(err.response?.data?.message || 'Tente novamente.');
        setWarnOpen(true);
      }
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

    let res;

    if (editingProject) {
      fd.append('_method', 'PUT');

      res = await axiosIns.post(`/projects/${editingProject.id}`, fd);
      setWarnTitle('Projeto atualizado!');
      setWarnSub('Dados atualizados com sucesso.');
    } else {
      res = await axiosIns.post('/projects', fd);
      setWarnTitle('Projeto criado!');
      setWarnSub('Novo projeto salvo com sucesso.');
    }

    const projectId = res.data.project.id;

    // criar etapas
    for (const step of steps) {
      const stepRes = await axiosIns.post(`/projects/${projectId}/steps`, {
        name: step.name,
      });

      const stepId = stepRes.data.step.id;

      for (const task of step.tasks) {
        await axiosIns.post(`/steps/${stepId}/tasks`, {
          name: task.name,
          date_start: task.date_start,
          date_end: task.date_end,
          type_id: 1,
        });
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
  function toggleMember(id: number)    { setSelectedTeam(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]); }

  // ── Pagination / filter ──────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...projects];

    // filtro por texto
    const q = search.toLowerCase();
    if (q) result = result.filter(p =>
      p.name.toLowerCase().includes(q) || (p.client?.name ?? '').toLowerCase().includes(q)
    );

    // filtro por cliente
    if (filterClient !== '') result = result.filter(p => p.client_id === filterClient);

    // ordenação
    result.sort((a, b) => {
      if (sortOrder === 'recent') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (sortOrder === 'oldest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (sortOrder === 'az')     return a.name.localeCompare(b.name, 'pt-BR');
      if (sortOrder === 'za')     return b.name.localeCompare(a.name, 'pt-BR');
      return 0;
    });

    return result;
  }, [projects, search, filterClient, sortOrder]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageStart  = (currentPage - 1) * PAGE_SIZE;
  const pageItems  = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  // ── Derived address label for card ───────────────────────────────────────────
  function cardLocation(p: Project) {
    if (p.address) return `${p.address.cidade.toUpperCase()}, ${p.address.estado.toUpperCase()}`;
    return 'SOMEWHERE';
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="projects-layout">
      <Sidebar />
      <main className="projects-main">
        <Header />

        <div className="projects-content">
          {isMock && <div className="mock-banner">Visualização com dados fictícios — backend ainda não disponível.</div>}

          {/* Header row */}
          <div className="page-header-row">
            <div>
              <h2 className="page-title">Projetos ativos</h2>
              <p className="page-subtitle">Visão geral de projetos em execução</p>
            </div>
            <button className={`btn-filtros ${showFilters ? 'btn-filtros--active' : ''}`} onClick={() => setShowFilters(f => !f)}>
              FILTROS {(filterClient !== '' || sortOrder !== 'recent') && <span className="filter-dot"/>}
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
                    { value: 'oldest', label: 'Mais antigos'  },
                    { value: 'az',     label: 'A → Z'         },
                    { value: 'za',     label: 'Z → A'         },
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
              <div className="grid-empty"><span className="spinner"/>Carregando projetos...</div>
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
                      <div className="card-bg" style={{ backgroundImage: `url('${API_BASE_URL.replace('/api', '')}/storage/${project.foto_path}')` }}/>
                      <div className="card-text">
                        <div className="card-location">{cardLocation(project)}</div>
                        <div className="card-title">{project.name}</div>
                      </div>
                    </>
                  ) : (
                    <div className="card-no-photo">
                      <div className="card-no-photo-icon">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                          <polyline points="21 15 16 10 5 21"/>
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
                      // usa architects do projeto se o backend retornar, senão mostra vazio
                      const archs = project.architects ?? [];
                      const visible = archs.slice(0, 3);
                      const extra   = archs.length - visible.length;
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
                                  {/* foto real se existir */}
                                  {fotoUrl && (
                                    <img
                                      src={fotoUrl}
                                      alt={a.name}
                                      style={{ width:'100%', height:'100%', objectFit:'cover', position:'absolute', inset:0, borderRadius:'50%' }}
                                      onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                    />
                                  )}
                                  {/* iniciais como fallback */}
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
                    <button className="card-action-btn" onClick={() => openEdit(project)}><IcoEdit/></button>
                    <button className="card-action-btn card-action-btn--del" onClick={() => openDeleteModal(project.id)}><IcoTrash/></button>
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
              <span className="pag-info">Mostrando <strong>{pageStart+1}–{Math.min(pageStart+PAGE_SIZE,filtered.length)}</strong> de <strong>{filtered.length}</strong></span>
              <div className="pagination">
                <button className="page-btn" disabled={currentPage===1} onClick={() => setCurrentPage(p=>p-1)}>‹</button>
                {Array.from({length:totalPages},(_,i)=>i+1).map(p=>(
                  <button key={p} className={`page-btn ${p===currentPage?'page-btn--active':''}`} onClick={() => setCurrentPage(p)}>{p}</button>
                ))}
                <button className="page-btn" disabled={currentPage===totalPages} onClick={() => setCurrentPage(p=>p+1)}>›</button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ── Confirm delete ──────────────────────────────────────────────────── */}
      <ModalConfirm
        isOpen={modalIsOpen}
        titulo="Deseja realmente excluir este projeto?"
        onCancel={() => { setModalIsOpen(false); setSelectedId(null); }}
        onConfirm={() => { if (selectedId) handleDelete(selectedId); setModalIsOpen(false); setSelectedId(null); }}
      />
      <ModalWarning isOpen={warnOpen} titulo={warnTitle} subtitulo={warnSub} onCancel={() => setWarnOpen(false)}/>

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
                <input id="name" name="name" className="form-input" type="text" placeholder="Ex: Residência Aurora" defaultValue={editingProject?.name ?? ''} required/>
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
                  <input className="form-input" placeholder="Rua, Av, Alameda..." value={addr.logradouro} onChange={e => setAddr(a=>({...a, logradouro: e.target.value}))} required/>
                </div>
              </div>

              <div className="row-three">
                <div className="form-group">
                  <label className="form-label">NÚMERO</label>
                  <input className="form-input" placeholder="123" value={addr.numero} onChange={e => setAddr(a=>({...a, numero: e.target.value}))} required/>
                </div>
                <div className="form-group" style={{ gridColumn: '2 / 4' }}>
                  <label className="form-label">COMPLEMENTO</label>
                  <input className="form-input" placeholder="Apto, Sala..." value={addr.complemento ?? ''} onChange={e => setAddr(a=>({...a, complemento: e.target.value}))}/>
                </div>
              </div>

              <div className="row-two">
                <div className="form-group">
                  <label className="form-label">BAIRRO</label>
                  <input className="form-input" placeholder="Centro" value={addr.bairro} onChange={e => setAddr(a=>({...a, bairro: e.target.value}))} required/>
                </div>
                <div className="form-group">
                  <label className="form-label">CEP</label>
                  <input className="form-input" placeholder="00000-000" value={addr.cep} onChange={e => setAddr(a=>({...a, cep: e.target.value}))} required/>
                </div>
              </div>

              <div className="row-two">
                <div className="form-group">
                  <label className="form-label">CIDADE</label>
                  <input className="form-input" placeholder="Belo Horizonte" value={addr.cidade} onChange={e => setAddr(a=>({...a, cidade: e.target.value}))} required/>
                </div>
                <div className="form-group">
                  <label className="form-label">ESTADO (UF)</label>
                  <input className="form-input" placeholder="MG" maxLength={2} value={addr.estado} onChange={e => setAddr(a=>({...a, estado: e.target.value.toUpperCase()}))} required/>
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
                      Foto atual: {editingProject.foto_path.split('/').pop()}<br/>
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
                <div className="form-section-title" style={{ marginBottom: 10 }}>ETAPAS DO PROJETO</div>

                {/* ── Etapas existentes (backend) ── */}
                {loadingSteps && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: '8px 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="spinner"/> Carregando etapas...
                  </div>
                )}

                {!loadingSteps && editingProject && existingSteps.length === 0 && steps.length === 0 && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '4px 0 10px', margin: 0 }}>
                    Nenhuma etapa cadastrada ainda.
                  </p>
                )}

                {existingSteps.map(step => {
                  const eKey = `existing-${step.id}`;
                  return (
                    <div key={eKey} className="step-block step-block--existing">
                      <div className="step-header" onClick={() => setExpandedStep(k => k === eKey ? null : eKey)}>
                        <IcoChevron open={expandedStep === eKey}/>
                        <span className="step-name">{step.name}</span>
                        <span className="step-badge-existing">salvo</span>
                        <span className="step-task-count">{step.tasks.length} tarefa{step.tasks.length !== 1 ? 's' : ''}</span>
                        <button
                          type="button"
                          className="step-remove-btn"
                          title="Excluir etapa"
                          onClick={e => { e.stopPropagation(); deleteExistingStep(step.id); }}
                        >×</button>
                      </div>

                      {expandedStep === eKey && (
                        <div className="step-body">
                          {step.tasks.length === 0 ? (
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>Nenhuma tarefa cadastrada.</p>
                          ) : (
                            <div className="task-list">
                              {step.tasks.map(task => (
                                <div key={task.id} className="task-item">
                                  <span className="task-dot"/>
                                  <span className="task-name">{task.name}</span>
                                  <span className="task-dates">{task.date_start} → {task.date_end}</span>
                                  {task.status && <span className={`task-status task-status--${task.status}`}>{task.status.replace('_',' ')}</span>}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                {steps.map(step => (
                  <div key={step.key} className="step-block step-block--new">
                    <div className="step-header" onClick={() => setExpandedStep(k => k === step.key ? null : step.key)}>
                      <IcoChevron open={expandedStep === step.key}/>
                      <span className="step-name">{step.name}</span>
                      <span className="step-badge-new">nova</span>
                      <span className="step-task-count">{step.tasks.length} tarefa{step.tasks.length !== 1 ? 's' : ''}</span>
                      <button type="button" className="step-remove-btn" onClick={e => { e.stopPropagation(); removeStep(step.key); }}>×</button>
                    </div>

                    {expandedStep === step.key && (
                      <div className="step-body">
                        {step.tasks.length > 0 && (
                          <div className="task-list">
                            {step.tasks.map(task => (
                              <div key={task.key} className="task-item">
                                <span className="task-dot"/>
                                <span className="task-name">{task.name}</span>
                                <span className="task-dates">{task.date_start} → {task.date_end}</span>
                                <button type="button" className="task-remove" onClick={() => removeTask(step.key, task.key)}>×</button>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="add-task-form">
                          <input
                            className="form-input"
                            placeholder="Nome da tarefa"
                            value={newTaskName}
                            onChange={e => setNewTaskName(e.target.value)}
                          />
                          <div className="row-two" style={{ marginTop: 6 }}>
                            <div className="form-group">
                              <label className="form-label">INÍCIO</label>
                              <input type="date" className="form-input" value={newTaskStart} onChange={e => setNewTaskStart(e.target.value)}/>
                            </div>
                            <div className="form-group">
                              <label className="form-label">FIM</label>
                              <input type="date" className="form-input" value={newTaskEnd} onChange={e => setNewTaskEnd(e.target.value)}/>
                            </div>
                          </div>
                          <button type="button" className="btn-add-task" onClick={() => addTask(step.key)}>
                            <IcoPlus/> Adicionar tarefa
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Add step row */}
                <div className="steps-row" style={{ marginTop: (existingSteps.length + steps.length) > 0 ? 10 : 0 }}>
                  <input
                    className="form-input"
                    placeholder="Nome da nova etapa..."
                    value={newStepName}
                    onChange={e => setNewStepName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addStep(); } }}
                  />
                  <button type="button" className="steps-add-btn" onClick={addStep}>+</button>
                </div>
              </div>

              <div>
                <div className="team-header">
                  <span className="section-label-sm" style={{ marginBottom:0 }}>ALOCAÇÃO DE EQUIPE</span>
                  <span className="team-count">{selectedTeam.length} selecionados</span>
                </div>
                <div style={{ height: 10 }}/>
                {architects.length === 0 ? (
                  <p style={{ fontSize:'0.82rem', color:'var(--text-muted)', textAlign:'center', padding:'16px 0' }}>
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
    </div>
  );
}