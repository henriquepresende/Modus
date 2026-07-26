import { useParams } from 'react-router-dom';
import { ProjectLogs } from '../../features/task/ProjectLogs/ProjectLogs';
import './BudgetLogsPage.css';

export function ProjectLogsPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <section className="budget-logs-content">
      <h1 className="budget-logs-title">Historico de Atividades</h1>

      <p className="budget-logs-audit">
        {id
          ? 'Este log rastreia as ações apenas DESTE projeto específico'
          : 'Este log rastreia as ações de TODOS os projetos cadastrados no sistema'}
      </p>

      <ProjectLogs projectId={id} />

      <footer className="budget-logs-audit">
        Nota de Auditoria: Este log e imutavel e gerado automaticamente pelo sistema.
      </footer>
    </section>
  );
}
