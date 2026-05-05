import React, { useState, useMemo, useEffect } from 'react';
import '../../styles/Team.css';
import '../../styles/Projects.css';
import { Sidebar } from '../Sidebar';
import { Header } from '../Header';
import axiosIns from '../../../services/axios';
import axios from 'axios';
import { API_BASE_URL } from '../../../../config/api.config';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Project {
  id: number;
  name: string;
}

interface Architect {
  id: number;
  name: string;
  email: string;
  document_cau: string;
  user?: {
    id: number;
    foto_path: string | null;
  };
  projects?: Project[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  '#1a3a5c','#0369a1','#374151','#4f46e5',
  '#0d9488','#7c3aed','#b45309','#065f46',
];
const getColor = (id: number) => AVATAR_COLORS[id % AVATAR_COLORS.length];
const getInitials = (name: string) =>
  name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();

// ─── Icons ───────────────────────────────────────────────────────────────────

const IcoEdit = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const IcoTrash = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14H6L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/>
    <path d="M9 6V4h6v2"/>
  </svg>
);

const IcoSave = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
    <polyline points="17 21 17 13 7 13 7 21"/>
    <polyline points="7 3 7 8 15 8"/>
  </svg>
);

// ─── Component ───────────────────────────────────────────────────────────────

export const Team: React.FC = () => {
  const [architects, setArchitects] = useState<Architect[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');

  // modal criar
  const [showCreate,   setShowCreate]   = useState(false);
  const [submitting,   setSubmitting]   = useState(false);
  const [createErrors, setCreateErrors] = useState<string[]>([]);
  const [createForm,   setCreateForm]   = useState({
    document_cau: '',
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  // modal editar
  const [showEdit,   setShowEdit]   = useState(false);
  const [editTarget, setEditTarget] = useState<Architect | null>(null);
  const [editForm,   setEditForm]   = useState({ name: '', email: '' });
  const [editErrors, setEditErrors] = useState<string[]>([]);

  // modal confirmar exclusão
  const [confirmId,   setConfirmId]   = useState<number | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const res = await axiosIns.get('/architects');
      setArchitects(res.data.architects ?? []);
    } catch (e) {
      console.error('Erro ao buscar arquitetos:', e);
    } finally {
      setLoading(false);
    }
  }

  // ── Create ─────────────────────────────────────────────────────────────────
  function openCreate() {
    setCreateForm({ document_cau:'', name:'', email:'', password:'', password_confirmation:'' });
    setCreateErrors([]);
    setShowCreate(true);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setCreateErrors([]);
    try {
      await axiosIns.post('/architects', createForm);
      setShowCreate(false);
      fetchAll();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        if (data?.errors) {
          setCreateErrors(Object.values(data.errors).flat() as string[]);
        } else {
          setCreateErrors([data?.message || 'Erro ao criar arquiteto.']);
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  // ── Edit ───────────────────────────────────────────────────────────────────
  function openEdit(a: Architect) {
    setEditTarget(a);
    setEditForm({ name: a.name, email: a.email });
    setEditErrors([]);
    setShowEdit(true);
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    setSubmitting(true);
    setEditErrors([]);
    try {
      await axiosIns.put(`/architects/${editTarget.id}`, editForm);
      setShowEdit(false);
      fetchAll();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        if (data?.errors) {
          setEditErrors(Object.values(data.errors).flat() as string[]);
        } else {
          setEditErrors([data?.message || 'Erro ao editar arquiteto.']);
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  // ── Delete ─────────────────────────────────────────────────────────────────
  function askDelete(id: number) { setConfirmId(id); setShowConfirm(true); }

  async function handleDelete() {
    if (!confirmId) return;
    try {
      await axiosIns.delete(`/architects/${confirmId}`);
      setArchitects(prev => prev.filter(a => a.id !== confirmId));
    } catch (e) {
      console.error('Erro ao excluir:', e);
    } finally {
      setShowConfirm(false);
      setConfirmId(null);
    }
  }

  // ── Filter ─────────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return architects;
    return architects.filter(a =>
      a.name.toLowerCase().includes(q)
    );
  }, [architects, search]);

  // ── Avatar helper ──────────────────────────────────────────────────────────
  function avatarContent(a: Architect) {
    const foto = a.user?.foto_path
      ? `${API_BASE_URL.replace('/api', '')}/storage/${a.user.foto_path}`
      : null;

    return (
      <div className="team-avatar-circle" style={{ background: getColor(a.id) }}>
        {foto
          ? <img src={foto} alt={a.name} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}/>
          : <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>{getInitials(a.name)}</span>
        }
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="team-layout">
      <Sidebar />

      <main className="team-main">
        <Header />

        <div className="team-content">

          {/* ── Header row ──────────────────────────────────────────────── */}
          <div className="team-header-row">
            <div>
              <h2 className="team-page-title">Arquitetos da equipe</h2>
              <p className="team-page-subtitle">Visão geral de todos os membros da equipe</p>
            </div>
            <div className="team-header-actions">
              <div className="team-search-wrap">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  className="team-search-input"
                  placeholder="Buscar por nome..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <button className="btn-add-architect" onClick={openCreate}>
                ADICIONAR ARQUITETO
              </button>
            </div>
          </div>

          {/* ── Grid ────────────────────────────────────────────────────── */}
          <div className="team-grid">
            {loading ? (
              <div className="team-empty"><span className="team-spinner"/>Carregando...</div>
            ) : filtered.length === 0 ? (
              <div className="team-empty">Nenhum arquiteto encontrado.</div>
            ) : filtered.map(a => (
              <div key={a.id} className="team-card">

                {/* Avatar sobreposto no topo */}
                <div className="team-avatar-wrap">
                  {avatarContent(a)}
                </div>

                <div className="team-card-body">
                  <h3 className="team-card-name">{a.name}</h3>
                  <div className="team-card-cau">{a.document_cau}</div>

                  {/* Alocação atual */}
                  <span className="team-alloc-label">ALOCAÇÃO ATUAL</span>
                  <div className="team-alloc-list">
                    {a.projects && a.projects.length > 0 ? (
                      a.projects.map(p => (
                        <span key={p.id} className="team-alloc-item">{p.name}</span>
                      ))
                    ) : (
                      <span className="team-no-alloc">Sem alocação</span>
                    )}
                  </div>

                  {/* Ações */}
                  <div className="team-card-actions">
                    <button className="team-action-btn" title="Editar" onClick={() => openEdit(a)}>
                      <IcoEdit />
                    </button>
                    <button className="team-action-btn team-action-btn--del" title="Excluir" onClick={() => askDelete(a.id)}>
                      <IcoTrash />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* ── Modal: Criar arquiteto ───────────────────────────────────────── */}
      {showCreate && (
        <div className="team-modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="team-modal-card" onClick={e => e.stopPropagation()}>
            <button className="team-modal-close" onClick={() => setShowCreate(false)}>×</button>

            <h2 className="team-modal-title">Novo Arquiteto</h2>
            <p className="team-modal-subtitle">Preencha os dados essenciais do arquiteto</p>

            <form className="team-modal-form" onSubmit={handleCreate}>

              <div className="team-form-group">
                <label className="team-form-label">DOCUMENTO CAU</label>
                <input
                  className="team-form-input"
                  placeholder="000.000.000-00"
                  value={createForm.document_cau}
                  onChange={e => setCreateForm(f => ({ ...f, document_cau: e.target.value }))}
                  required
                />
              </div>

              <div className="team-form-group">
                <label className="team-form-label">NOME</label>
                <input
                  className="team-form-input"
                  placeholder="Digite o nome completo"
                  value={createForm.name}
                  onChange={e => setCreateForm(f => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>

              <div className="team-form-group">
                <label className="team-form-label">E-MAIL</label>
                <input
                  type="email"
                  className="team-form-input"
                  placeholder="exemplo@email.com"
                  value={createForm.email}
                  onChange={e => setCreateForm(f => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>

              <div className="team-form-group">
                <label className="team-form-label">CHAVE DE ACESSO (SENHA)</label>
                <input
                  type="password"
                  className="team-form-input"
                  placeholder="••••••••"
                  value={createForm.password}
                  onChange={e => setCreateForm(f => ({ ...f, password: e.target.value }))}
                  required
                  minLength={8}
                />
              </div>

              <div className="team-form-group">
                <label className="team-form-label">CONFIRMAR SENHA</label>
                <input
                  type="password"
                  className="team-form-input"
                  placeholder="••••••••"
                  value={createForm.password_confirmation}
                  onChange={e => setCreateForm(f => ({ ...f, password_confirmation: e.target.value }))}
                  required
                  minLength={8}
                />
              </div>

              {/* Erros */}
              {createErrors.length > 0 && (
                <div style={{ background: '#fee2e2', borderRadius: 8, padding: '10px 14px' }}>
                  {createErrors.map((err, i) => (
                    <p key={i} style={{ margin: 0, fontSize: '0.8rem', color: '#dc2626', fontWeight: 500 }}>{err}</p>
                  ))}
                </div>
              )}

              <div className="team-modal-actions">
                <button type="submit" className="btn-modal-save" disabled={submitting}>
                  <IcoSave /> {submitting ? 'Salvando...' : 'SALVAR'}
                </button>
                <button type="button" className="btn-modal-cancel" onClick={() => setShowCreate(false)}>
                  CANCELAR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Editar arquiteto ──────────────────────────────────────── */}
      {showEdit && editTarget && (
        <div className="team-modal-overlay" onClick={() => setShowEdit(false)}>
          <div className="team-modal-card" onClick={e => e.stopPropagation()}>
            <button className="team-modal-close" onClick={() => setShowEdit(false)}>×</button>

            <h2 className="team-modal-title">Editar Arquiteto</h2>
            <p className="team-modal-subtitle">Edite os dados essenciais do arquiteto</p>

            <form className="team-modal-form" onSubmit={handleEdit}>

              <div className="team-form-group">
                <label className="team-form-label">NOME</label>
                <input
                  className="team-form-input"
                  placeholder={editTarget.name}
                  value={editForm.name}
                  onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                  required
                />
              </div>

              <div className="team-form-group">
                <label className="team-form-label">E-MAIL</label>
                <input
                  type="email"
                  className="team-form-input"
                  placeholder={editTarget.email}
                  value={editForm.email}
                  onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>

              {/* Erros */}
              {editErrors.length > 0 && (
                <div style={{ background: '#fee2e2', borderRadius: 8, padding: '10px 14px' }}>
                  {editErrors.map((err, i) => (
                    <p key={i} style={{ margin: 0, fontSize: '0.8rem', color: '#dc2626', fontWeight: 500 }}>{err}</p>
                  ))}
                </div>
              )}

              <div className="team-modal-actions">
                <button type="submit" className="btn-modal-save" disabled={submitting}>
                  <IcoSave /> {submitting ? 'Salvando...' : 'SALVAR'}
                </button>
                <button type="button" className="btn-modal-cancel" onClick={() => setShowEdit(false)}>
                  CANCELAR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Confirmar exclusão ────────────────────────────────────── */}
      {showConfirm && (
        <div className="team-modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="team-modal-card" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <h2 className="team-modal-title" style={{ fontSize: '1.2rem' }}>Excluir arquiteto?</h2>
            <p className="team-modal-subtitle">Esta ação não pode ser desfeita.</p>
            <div className="team-modal-actions">
              <button
                className="btn-modal-save"
                style={{ background: '#dc2626' }}
                onClick={handleDelete}
              >
                Sim, excluir
              </button>
              <button className="btn-modal-cancel" onClick={() => setShowConfirm(false)}>
                CANCELAR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Team;