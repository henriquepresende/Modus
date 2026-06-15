import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axiosIns from '../../../services/axios';
import { Sidebar } from '../Sidebar';
import { Header } from '../Header';
import '../../../budgets/styles/BudgetLogsPage.css';

interface ActivityLog {
  id: number;
  action: string;
  created_at: string;
  user: { id: number; name: string };
}

interface PaginatedLogs {
  data: ActivityLog[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}

export function ProjectLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [page]);

  async function fetchLogs() {
    setLoading(true);
    try {
     const { data } = await axiosIns.get<PaginatedLogs>(`/logs`, {
        params: { page },
    });
      setLogs(data.data);
      setMeta({ current_page: data.current_page, last_page: data.last_page, total: data.total });
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    return {
      date: d.toLocaleDateString('pt-BR'),
      time: d.toLocaleTimeString('pt-BR'),
    };
  }

  return (
    <div className="budget-logs-shell">
      <Sidebar />
      <main className="budget-logs-main">
        <Header />
        <section className="budget-logs-content">
          <h1 className="budget-logs-title">Historico de Atividades</h1>

          <div className="budget-logs-panel">
            <div className="budget-logs-table-head">
              <span>DATA E HORA</span>
              <span>USUARIO</span>
              <span>ACAO</span>
            </div>

            <div className="budget-logs-list">
              {loading ? (
                <p style={{ padding: '1rem' }}>Carregando...</p>
              ) : logs.length === 0 ? (
                <p style={{ padding: '1rem', color: 'var(--color-muted)' }}>Nenhum log registrado ainda.</p>
              ) : (
                logs.map((log) => {
                  const { date, time } = formatDate(log.created_at);
                  return (
                    <article key={log.id} className="budget-log-row">
                      <div className="budget-log-date">
                        <strong>{date}</strong>
                        <small>{time}</small>
                      </div>

                      <div className="budget-log-user">
                        <div className="budget-log-avatar">
                          {log.user.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <span>{log.user.name}</span>
                      </div>

                      <div className="budget-log-action">
                        <p>{log.action}</p>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            <div className="budget-logs-footer">
              <span>Exibindo {logs.length} de {meta.total} registros</span>
              <div className="budget-logs-pagination">
                <button
                  type="button"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={meta.current_page === 1}
                >
                  &lsaquo;
                </button>
                {Array.from({ length: meta.last_page }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={p === meta.current_page ? 'is-active' : ''}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPage(p => Math.min(meta.last_page, p + 1))}
                  disabled={meta.current_page === meta.last_page}
                >
                  &rsaquo;
                </button>
              </div>
            </div>
          </div>

          <footer className="budget-logs-audit">
            Nota de Auditoria: Este log e imutavel e gerado automaticamente pelo sistema.
          </footer>
        </section>
      </main>
    </div>
  );
}