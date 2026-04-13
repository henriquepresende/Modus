import React, { useState, useEffect, useMemo } from 'react';
import { Sidebar } from './Sidebar';
//import { EditClientModal } from './EditClientModal';
import '../styles/Customers.css';
import { API_BASE_URL } from '../../../config/api.config';
// ─── Types ────────────────────────────────────────────────────────────────────

export interface Client {
  id: number;
  user_id: number;
  name: string;
  email: string;
  document: string;
  phone: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  user: {
    id: number;
    name: string;
    email: string;
    status: boolean;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
  };
  projectType?: 'RESIDENCIAL' | 'COMERCIAL';
  projectName?: string;
  projectStatus?: 'EM PROJETO' | 'EM OBRA' | 'FINALIZADO';
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_CLIENTS: Client[] = [
  { id: 1, user_id: 1, name: 'Jonas Marcos',    email: 'jonas@modus.com',    document: '111.111.111-11', phone: '31991111111', created_at: '', updated_at: '', deleted_at: null, projectType: 'RESIDENCIAL', projectName: 'Projeto casa de luxo',    projectStatus: 'EM PROJETO', user: { id: 1, name: 'Jonas Marcos',    email: 'jonas@modus.com',    status: true, email_verified_at: null, created_at: '', updated_at: '', deleted_at: null } },
  { id: 2, user_id: 2, name: 'Marcos Oliveira', email: 'marcos@modus.com',   document: '222.222.222-22', phone: '31992222222', created_at: '', updated_at: '', deleted_at: null, projectType: 'COMERCIAL',   projectName: 'Projeto casa de luxo',    projectStatus: 'EM OBRA',    user: { id: 2, name: 'Marcos Oliveira', email: 'marcos@modus.com',   status: true, email_verified_at: null, created_at: '', updated_at: '', deleted_at: null } },
  { id: 3, user_id: 3, name: 'João Silva',      email: 'joao@modus.com',     document: '333.333.333-33', phone: '31993333333', created_at: '', updated_at: '', deleted_at: null, projectType: 'RESIDENCIAL', projectName: 'Projeto casa',            projectStatus: 'FINALIZADO', user: { id: 3, name: 'João Silva',      email: 'joao@modus.com',     status: true, email_verified_at: null, created_at: '', updated_at: '', deleted_at: null } },
  { id: 4, user_id: 4, name: 'Oliver Coutinho', email: 'oliver@modus.com',   document: '444.444.444-44', phone: '31994444444', created_at: '', updated_at: '', deleted_at: null, projectType: 'COMERCIAL',   projectName: 'Projeto prédio de luxo',  projectStatus: 'EM PROJETO', user: { id: 4, name: 'Oliver Coutinho', email: 'oliver@modus.com',   status: true, email_verified_at: null, created_at: '', updated_at: '', deleted_at: null } },
  { id: 5, user_id: 5, name: 'Matheus Souza',   email: 'matheus@modus.com',  document: '555.555.555-55', phone: '31995555555', created_at: '', updated_at: '', deleted_at: null, projectType: 'RESIDENCIAL', projectName: 'Projeto condomínio',      projectStatus: 'EM OBRA',    user: { id: 5, name: 'Matheus Souza',   email: 'matheus@modus.com',  status: true, email_verified_at: null, created_at: '', updated_at: '', deleted_at: null } },
  { id: 6, user_id: 6, name: 'Fernanda Lima',   email: 'fernanda@modus.com', document: '666.666.666-66', phone: '31996666666', created_at: '', updated_at: '', deleted_at: null, projectType: 'RESIDENCIAL', projectName: 'Projeto cobertura',       projectStatus: 'EM PROJETO', user: { id: 6, name: 'Fernanda Lima',   email: 'fernanda@modus.com', status: true, email_verified_at: null, created_at: '', updated_at: '', deleted_at: null } },
  { id: 7, user_id: 7, name: 'Ricardo Alves',   email: 'ricardo@modus.com',  document: '777.777.777-77', phone: '31997777777', created_at: '', updated_at: '', deleted_at: null, projectType: 'COMERCIAL',   projectName: 'Projeto galpão',          projectStatus: 'FINALIZADO', user: { id: 7, name: 'Ricardo Alves',   email: 'ricardo@modus.com',  status: true, email_verified_at: null, created_at: '', updated_at: '', deleted_at: null } },
  { id: 8, user_id: 8, name: 'Camila Rocha',    email: 'camila@modus.com',   document: '888.888.888-88', phone: '31998888888', created_at: '', updated_at: '', deleted_at: null, projectType: 'RESIDENCIAL', projectName: 'Projeto villa',           projectStatus: 'EM OBRA',    user: { id: 8, name: 'Camila Rocha',    email: 'camila@modus.com',   status: true, email_verified_at: null, created_at: '', updated_at: '', deleted_at: null } },
];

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

type StatusType = 'EM PROJETO' | 'EM OBRA' | 'FINALIZADO';

function getStatusInfo(status?: StatusType) {
  switch (status) {
    case 'EM PROJETO': return { dotClass: 'dot-blue',   label: 'Em Projeto' };
    case 'EM OBRA':    return { dotClass: 'dot-orange', label: 'Em Obra' };
    case 'FINALIZADO': return { dotClass: 'dot-green',  label: 'Finalizado' };
    default:           return { dotClass: 'dot-blue',   label: status ?? '—' };
  }
}

// ─── Icons ────────────────────────────────────────────────────────────────────

const IconPlus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const IconSearch = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const IconFilter = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
    <line x1="4" y1="6" x2="20" y2="6" /><line x1="8" y1="12" x2="16" y2="12" /><line x1="11" y1="18" x2="13" y2="18" />
  </svg>
);
const IconDownload = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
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

// ─── StatCard ─────────────────────────────────────────────────────────────────

interface StatCardProps {
  iconBg: string;
  icon: React.ReactNode;
  label: string;
  value: string | number;
  badge: string;
  badgeVariant: 'green' | 'gray';
}

function StatCard({ iconBg, icon, label, value, badge, badgeVariant }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-icon-wrap" style={{ background: iconBg }}>{icon}</div>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value">
          {value}{' '}
          <span className={`stat-badge stat-badge--${badgeVariant}`}>{badge}</span>
        </p>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const PAGE_SIZE = 5;

export function Customers() {
  const [clients, setClients]             = useState<Client[]>([]);
  const [loading, setLoading]             = useState(true);
  const [search, setSearch]               = useState('');
  const [currentPage, setCurrentPage]     = useState(1);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [error, setError] = useState('');
  // ── Fetch ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    async function loadClients() {
      try {
        setLoading(true);
        setError('');

        const res = await fetch(`${API_BASE_URL}/clients`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
 
        const data = await res.json();
 
        if (!res.ok) {
          setError(data.message ?? 'Erro ao carregar clientes.');
          return;
        }
 
        setClients(data.clients);
      } catch (err) {
        console.error('Erro ao carregar clientes:', err);
      } finally {
        setLoading(false);
      }
    }
    loadClients();
  }, []);

  // ── Busca ─────────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.projectName ?? '').toLowerCase().includes(q),
    );
  }, [clients, search]);

  const totalPages  = Math.ceil(filtered.length / PAGE_SIZE);
  const pageStart   = (currentPage - 1) * PAGE_SIZE;
  const pageClients = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setSearch(e.target.value);
    setCurrentPage(1);
  }

  function handleEdit(id: number) {
    setEditingClient(clients.find((c) => c.id === id) ?? null);
  }

  function handleSave(updated: Client) {
    setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  }

  function handleDelete(id: number) {
    if (window.confirm('Tem certeza que deseja excluir este cliente?')) {
      setClients((prev) => prev.filter((c) => c.id !== id));
    }
  }

  function handleNewClient() {
    alert('Abrir modal de novo cliente');
  }

  function handleExport() {
    const csv = [
      ['ID', 'Nome', 'Email', 'Documento', 'Telefone'].join(','),
      ...clients.map((c) => [c.id, c.name, c.email, c.document, c.phone].join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'clientes.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="customers-layout">
      <Sidebar />

      <main className="customers-main">
        {/* Topbar */}
        <header className="customers-topbar">
          <div className="topbar-actions">
            <button className="topbar-icon-btn" aria-label="Notificações">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </button>
            <button className="topbar-icon-btn" aria-label="Ajuda">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </button>
            <div className="topbar-avatar">MG</div>
          </div>
        </header>

        <div className="customers-content">
          {/* Page header */}
          <div className="page-header">
            <div>
              <h1 className="page-title">Clientes do escritório</h1>
              <p className="page-subtitle">Gerencie sua carteira de clientes e projetos ativos.</p>
            </div>
            <button className="btn-new" onClick={handleNewClient}>
              <IconPlus />
              Criar um novo cliente
            </button>
          </div>

          {/* Stats */}
          <div className="stats-row">
            <StatCard
              iconBg="#e0f7f4"
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" width="22" height="22"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
              label="Clientes Ativos" value={124} badge="+3.2%" badgeVariant="green"
            />
            <StatCard
              iconBg="#dbeafe"
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" width="22" height="22"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>}
              label="Novos Clientes/Mês" value={8} badge="+12%" badgeVariant="green"
            />
            <StatCard
              iconBg="#fef9c3"
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" width="22" height="22"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>}
              label="Projetos em Andamento" value={42} badge="Estável" badgeVariant="gray"
            />
          </div>

          {/* Tabela */}
          <div className="table-card">
            <div className="table-toolbar">
              <div className="search-wrap">
                <IconSearch />
                <input
                  className="search-input"
                  type="text"
                  placeholder="Buscar por nome, empresa ou projeto..."
                  value={search}
                  onChange={handleSearch}
                />
              </div>
              <div className="toolbar-actions">
                <button className="btn-secondary"><IconFilter /> Filtrar</button>
                <button className="btn-secondary" onClick={handleExport}><IconDownload /> Exportar</button>
              </div>
            </div>

            <div className="table-scroll">
              <table className="clients-table">
                <thead>
                  <tr>
                    <th>Nome do Cliente</th>
                    <th>Tipo de Projeto</th>
                    <th>Status do Projeto</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="table-empty">
                        <span className="spinner" /> Carregando clientes...
                      </td>
                    </tr>
                  ) : pageClients.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="table-empty">Nenhum cliente encontrado.</td>
                    </tr>
                  ) : (
                    pageClients.map((client) => {
                      const { dotClass, label } = getStatusInfo(client.projectStatus as StatusType);
                      return (
                        <tr key={client.id}>
                          <td>
                            <div className="client-cell">
                              <div className="client-avatar" style={{ background: getAvatarColor(client.id) }}>
                                {getInitials(client.name)}
                              </div>
                              <div>
                                <p className="client-name">{client.name}</p>
                                <p className="client-sub">{client.projectName ?? client.email}</p>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${client.projectType === 'RESIDENCIAL' ? 'badge--res' : 'badge--com'}`}>
                              {client.projectType ?? '—'}
                            </span>
                          </td>
                          <td>
                            <div className="status-cell">
                              <span className={`status-dot ${dotClass}`} />
                              {label}
                            </div>
                          </td>
                          <td>
                            <div className="actions-cell">
                              <button className="action-btn" title="Editar" onClick={() => handleEdit(client.id)}>
                                <IconEdit />
                              </button>
                              <button className="action-btn action-btn--del" title="Excluir" onClick={() => handleDelete(client.id)}>
                                <IconTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Paginação */}
            <div className="table-footer">
              <span className="pagination-info">
                Mostrando{' '}
                <strong>{filtered.length === 0 ? 0 : pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)}</strong>{' '}
                de <strong>{filtered.length}</strong> clientes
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
          </div>
        </div>
      </main>

      {/* Modal de edição */}
      {/* <EditClientModal
        client={editingClient}
        isOpen={editingClient !== null}
        onClose={() => setEditingClient(null)}
        onSave={handleSave}
      /> */}
    </div>
  );
}

export default Customers;