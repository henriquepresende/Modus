import { CalendarDays, FileText, MessageSquare, SlidersHorizontal, TriangleAlert } from 'lucide-react';
import { Sidebar } from '../../auth/pages/Sidebar';
import { Header } from '../../auth/pages/Header';
import '../styles/BudgetLogsPage.css';

interface ActivityLog {
  id: number;
  date: string;
  time: string;
  userName: string;
  actionText: string;
  actionType: string;
  detailText: string;
  type: 'status' | 'upload' | 'comment' | 'priority';
}

const activityLogs: ActivityLog[] = [
  {
    id: 1,
    date: '12/10/2023',
    time: '14:30:45',
    userName: 'Carlos Silva',
    actionText: 'Alterou o status da tarefa "Modelagem 3D" para ',
    actionType: 'STATUS CHANGE',
    detailText: 'Concluido',
    type: 'status',
  },
  {
    id: 2,
    date: '12/10/2023',
    time: '11:15:22',
    userName: 'Marina Costa',
    actionText: 'Fez o upload do arquivo "Plantas_Baixas_Rev02.dwg" na pasta de Entregaveis.',
    actionType: 'FILE UPLOAD',
    detailText: '',
    type: 'upload',
  },
  {
    id: 3,
    date: '11/10/2023',
    time: '16:45:10',
    userName: 'Ricardo Menezes',
    actionText: 'Adicionou um comentario em "Aprovacao de Materiais".',
    actionType: 'NEW COMMENT',
    detailText: '"A amostra de marmore Carrara foi aprovada pelo cliente."',
    type: 'comment',
  },
  {
    id: 4,
    date: '11/10/2023',
    time: '09:05:33',
    userName: 'Carlos Silva',
    actionText: 'Alterou a prioridade do marco Entrega Executiva para ',
    actionType: 'PRIORITY CHANGE',
    detailText: 'Urgente',
    type: 'priority',
  },
];

function iconByType(type: ActivityLog['type']) {
  switch (type) {
    case 'status':
      return <SlidersHorizontal size={14} />;
    case 'upload':
      return <FileText size={14} />;
    case 'comment':
      return <MessageSquare size={14} />;
    default:
      return <TriangleAlert size={14} />;
  }
}

export function BudgetLogsPage() {
  return (
    <div className="budget-logs-shell">
      <Sidebar />

      <main className="budget-logs-main">
        <Header />

        <section className="budget-logs-content">
          <h1 className="budget-logs-title">Historico de Atividades</h1>

          <div className="budget-logs-panel">
            <div className="budget-logs-filters">
              <label className="budget-filter">
                <span>DATA</span>
                <div className="budget-filter-control">
                  <CalendarDays size={14} />
                  <select defaultValue="ultimos7dias" aria-label="Filtrar por data">
                    <option value="ultimos7dias">Ultimos 7 dias</option>
                    <option value="ultimos30dias">Ultimos 30 dias</option>
                    <option value="esteMes">Este mes</option>
                  </select>
                </div>
              </label>

              <label className="budget-filter">
                <span>USUARIO</span>
                <div className="budget-filter-control">
                  <select defaultValue="todos" aria-label="Filtrar por usuario">
                    <option value="todos">Todos os Usuarios</option>
                    <option value="carlos">Carlos Silva</option>
                    <option value="marina">Marina Costa</option>
                    <option value="ricardo">Ricardo Menezes</option>
                  </select>
                </div>
              </label>

              <label className="budget-filter">
                <span>TIPO DE ACAO</span>
                <div className="budget-filter-control">
                  <select defaultValue="todas" aria-label="Filtrar por tipo de acao">
                    <option value="todas">Todas as Acoes</option>
                    <option value="status">Status</option>
                    <option value="upload">Upload de arquivo</option>
                    <option value="comment">Comentario</option>
                    <option value="priority">Prioridade</option>
                  </select>
                </div>
              </label>

              <button type="button" className="budget-filter-action" aria-label="Filtros avancados">
                <SlidersHorizontal size={16} />
              </button>
            </div>

            <div className="budget-logs-table-head">
              <span>DATA E HORA</span>
              <span>USUARIO</span>
              <span>ACAO</span>
              <span>DETALHES</span>
            </div>

            <div className="budget-logs-list" role="table" aria-label="Historico de atividades">
              {activityLogs.map((log) => (
                <article key={log.id} className="budget-log-row" role="row">
                  <div className="budget-log-date" role="cell">
                    <strong>{log.date}</strong>
                    <small>{log.time}</small>
                  </div>

                  <div className="budget-log-user" role="cell">
                    <div className="budget-log-avatar">{log.userName.split(' ').map((name) => name[0]).join('').slice(0, 2)}</div>
                    <span>{log.userName}</span>
                  </div>

                  <div className="budget-log-action" role="cell">
                    <span className={`budget-log-icon budget-log-icon--${log.type}`}>{iconByType(log.type)}</span>
                    <div>
                      <p>
                        {log.actionText}
                        {log.detailText && (log.type === 'status' || log.type === 'priority') ? (
                          <strong>{log.detailText}</strong>
                        ) : null}
                      </p>
                      <small>{log.actionType}</small>
                    </div>
                  </div>

                  <div className="budget-log-details" role="cell">
                    {log.type === 'comment' ? log.detailText : '-'}
                  </div>
                </article>
              ))}
            </div>

            <div className="budget-logs-footer">
              <span>Exibindo 4 de 248 registros</span>

              <div className="budget-logs-pagination" aria-label="Paginacao">
                <button type="button" aria-label="Pagina anterior">&lsaquo;</button>
                <button type="button" className="is-active">1</button>
                <button type="button">2</button>
                <button type="button">3</button>
                <button type="button" aria-label="Proxima pagina">&rsaquo;</button>
              </div>
            </div>
          </div>

          <footer className="budget-logs-audit">
            Nota de Auditoria: Este log e imutavel e gerado automaticamente pelo sistema. Registros sao mantidos por um periodo de 5 anos conforme a politica de conformidade da MODUS.
          </footer>
        </section>
      </main>
    </div>
  );
}
