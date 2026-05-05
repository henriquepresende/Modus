import '../styles/Customers.css';
import React, { useEffect, useMemo, useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { API_BASE_URL } from '../../../config/api.config';

export interface TaskRow {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  status: 'concluida' | 'em_andamento' | 'bloqueada' | 'dependente';
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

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

function getTaskStatusInfo(status: TaskRow['status']) {
  switch (status) {
    case 'em_andamento':
      return { dotClass: 'dot-blue', label: 'Em andamento' };
    case 'bloqueada':
      return { dotClass: 'dot-orange', label: 'Bloqueada' };
    case 'dependente':
      return { dotClass: 'dot-violet', label: 'Dependente' };
    case 'concluida':
      return { dotClass: 'dot-green', label: 'Concluída' };
    default:
      return { dotClass: 'dot-blue', label: status };
  }
}

function truncate(text: string | null, max: number): string {
  if (!text) return '—';
  if (text.length <= max) return text;
  return `${text.slice(0, max)}…`;
}

const STATUS_SET = new Set<TaskRow['status']>(['concluida', 'em_andamento', 'bloqueada', 'dependente']);

function normalizeTask(raw: Record<string, unknown>): TaskRow {
  const st = raw.status;
  const status: TaskRow['status'] =
    typeof st === 'string' && STATUS_SET.has(st as TaskRow['status'])
      ? (st as TaskRow['status'])
      : 'em_andamento';
  return {
    id: Number(raw.id),
    user_id: Number(raw.user_id),
    title: String(raw.title ?? ''),
    description: raw.description == null ? null : String(raw.description),
    status,
    due_date: raw.due_date == null ? null : String(raw.due_date),
    created_at: String(raw.created_at ?? ''),
    updated_at: String(raw.updated_at ?? ''),
  };
}

function formatDueDate(isoOrDate: string | null): string {
  if (!isoOrDate) return '—';
  const s = isoOrDate.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    return new Date(`${s}T12:00:00`).toLocaleDateString('pt-BR');
  }
  const d = new Date(isoOrDate);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('pt-BR');
}

const PAGE_SIZE = 5;

export function Dashboard() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadTasks() {
      try {
        setLoading(true);
        setError('');
        if (!API_BASE_URL) {
          setError('Variável VITE_API_URL não configurada. Defina-a no .env do frontend.');
          return;
        }
        const res = await fetch(`${API_BASE_URL}/tasks`, {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message ?? 'Erro ao carregar tarefas.');
          return;
        }
        const rawList = Array.isArray(data.tasks) ? data.tasks : [];
        setTasks(rawList.map((row: Record<string, unknown>) => normalizeTask(row)));
      } catch (err) {
        console.error(err);
        setError('Erro ao carregar tarefas.');
      } finally {
        setLoading(false);
      }
    }
    loadTasks();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return tasks;
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.description ?? '').toLowerCase().includes(q),
    );
  }, [tasks, search]);

  const stats = useMemo(() => {
    const emAndamento = tasks.filter((t) => t.status === 'em_andamento').length;
    const concluidas = tasks.filter((t) => t.status === 'concluida').length;
    const bloqueadasOuDep = tasks.filter((t) => t.status === 'bloqueada' || t.status === 'dependente').length;
    return { emAndamento, concluidas, bloqueadasOuDep };
  }, [tasks]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageTasks = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setSearch(e.target.value);
    setCurrentPage(1);
  }

  function handleExport() {
    const csv = [
      ['ID', 'Título', 'Status', 'Prazo', 'Descrição'].join(','),
      ...tasks.map((t) =>
        [
          t.id,
          `"${t.title.replace(/"/g, '""')}"`,
          t.status,
          t.due_date ?? '',
          `"${(t.description ?? '').replace(/"/g, '""')}"`,
        ].join(','),
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'minhas-tarefas.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="customers-layout">
      <Sidebar />

      <main className="customers-main">
        <Header />

        <div className="customers-content">
          <div className="page-header">
            <div>
              <h1 className="page-title">Minhas tarefas</h1>
              <p className="page-subtitle">
                Visualize e acompanhe suas atividades conforme o fluxo do escritório.
              </p>
            </div>
          </div>

          <div className="stats-row">
            <StatCard
              iconBg="#fef9c3"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" width="22" height="22">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              }
              label="Em andamento"
              value={stats.emAndamento}
              badge="ativas"
              badgeVariant="gray"
            />
            <StatCard
              iconBg="#e0f7f4"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" width="22" height="22">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              }
              label="Concluídas"
              value={stats.concluidas}
              badge="finalizadas"
              badgeVariant="green"
            />
            <StatCard
              iconBg="#dbeafe"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" width="22" height="22">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              }
              label="Bloqueadas / dependentes"
              value={stats.bloqueadasOuDep}
              badge="atenção"
              badgeVariant="gray"
            />
          </div>

          <div className="table-card">
            <div className="table-toolbar">
              <div className="search-wrap">
                <IconSearch />
                <input
                  className="search-input"
                  type="text"
                  placeholder="Buscar por título ou descrição..."
                  value={search}
                  onChange={handleSearch}
                />
              </div>
              <div className="toolbar-actions">
                <button type="button" className="btn-secondary">
                  <IconFilter /> Filtrar
                </button>
                <button type="button" className="btn-secondary" onClick={handleExport}>
                  <IconDownload /> Exportar
                </button>
              </div>
            </div>

            <div className="table-scroll">
              <table className="clients-table">
                <thead>
                  <tr>
                    <th>Título</th>
                    <th>Descrição</th>
                    <th>Status</th>
                    <th>Prazo</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="table-empty">
                        <span className="spinner" /> Carregando tarefas...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={4} className="table-empty">{error}</td>
                    </tr>
                  ) : pageTasks.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="table-empty">Nenhuma tarefa encontrada.</td>
                    </tr>
                  ) : (
                    pageTasks.map((task) => {
                      const { dotClass, label } = getTaskStatusInfo(task.status);
                      return (
                        <tr key={task.id}>
                          <td>
                            <div className="client-cell">
                              <div>
                                <p className="client-name">{task.title}</p>
                                <p className="client-sub">#{task.id}</p>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="client-sub">{truncate(task.description, 80)}</span>
                          </td>
                          <td>
                            <div className="status-cell">
                              <span className={`status-dot ${dotClass}`} />
                              {label}
                            </div>
                          </td>
                          <td>{formatDueDate(task.due_date)}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              <span className="pagination-info">
                Mostrando{' '}
                <strong>{filtered.length === 0 ? 0 : pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)}</strong>{' '}
                de <strong>{filtered.length}</strong> tarefas
              </span>
              <div className="pagination">
                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  Anterior
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`page-btn ${p === currentPage ? 'page-btn--active' : ''}`}
                    onClick={() => setCurrentPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  Próximo
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
