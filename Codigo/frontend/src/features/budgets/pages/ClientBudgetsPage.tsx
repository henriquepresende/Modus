import { useCallback, useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../../auth/pages/Sidebar';
import { Header } from '../../auth/pages/Header';
import axiosIns from '../../services/axios';
import { fetchProjeto } from '../../services/tasksService';
import { API_BASE_URL } from '../../../config/api.config';
import '../styles/ClientBudgetsPage.css';

interface ProjectItem {
  id: number;
  name: string;
}

type BudgetCardStatus = 'pending' | 'approved' | 'rejected';

interface BudgetApiItem {
  id: number;
  supplier?: string;
  description?: string | null;
  file_path?: string | null;
  value?: string | number;
  status?: string;
  created_at?: string;
  task_id?: number;
}

interface BudgetCardItem {
  id: number;
  taskId: number;
  title: string;
  statusLabel: string;
  status: BudgetCardStatus;
  date: string;
  supplier: string;
  value: string;
  documentUrl?: string | null;
}

function statusTone(status: BudgetCardStatus) {
  switch (status) {
    case 'approved':
      return 'blue';
    case 'rejected':
      return 'red';
    default:
      return 'gray';
  }
}

function normalizeBudgetStatus(status?: string): BudgetCardStatus {
  switch ((status ?? 'pendente').toLowerCase()) {
    case 'aprovado':
    case 'approved':
      return 'approved';
    case 'recusado':
    case 'rejected':
      return 'rejected';
    default:
      return 'pending';
  }
}

function statusLabel(status: BudgetCardStatus) {
  switch (status) {
    case 'approved':
      return 'Aprovado';
    case 'rejected':
      return 'Recusado';
    default:
      return 'Aguardando';
  }
}

function formatCurrency(value?: string | number) {
  const numberValue = typeof value === 'string' ? Number(value) : value;

  if (typeof numberValue !== 'number' || Number.isNaN(numberValue)) {
    return 'R$ 0,00';
  }

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(numberValue);
}

function formatDate(dateValue?: string) {
  if (!dateValue) {
    return 'Sem data';
  }

  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Sem data';
  }

  return new Intl.DateTimeFormat('pt-BR').format(parsedDate);
}

function buildDocumentUrl(filePath?: string | null) {
  if (!filePath) {
    return null;
  }

  const baseUrl = API_BASE_URL?.replace(/\/api\/?$/, '') ?? '';
  return `${baseUrl}/storage/${filePath}`;
}

export function ClientBudgetsPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [budgetCards, setBudgetCards] = useState<BudgetCardItem[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingBudgets, setLoadingBudgets] = useState(false);
  const [savingBudgetId, setSavingBudgetId] = useState<number | null>(null);

  const loadBudgets = useCallback(async (projectId: number | null) => {
    if (!projectId) {
      setBudgetCards([]);
      return;
    }

    setLoadingBudgets(true);

    try {
      const project = await fetchProjeto(String(projectId));
      const tasks = project.etapas.flatMap(etapa => etapa.tarefas);

      const budgetsByTask = await Promise.all(
        tasks.map(async task => {
          const response = await axiosIns.get(`/tasks/${task.id}/budgets`);
          const taskBudgets: BudgetApiItem[] = response.data.budgets ?? [];

          return taskBudgets.map(budget => {
            const normalizedStatus = normalizeBudgetStatus(budget.status);

            return {
              id: budget.id,
              taskId: task.id,
              title: `Orçamento de ${task.name}`,
              status: normalizedStatus,
              statusLabel: statusLabel(normalizedStatus),
              date: formatDate(budget.created_at),
              supplier: budget.supplier ?? 'Fornecedor não informado',
              value: formatCurrency(budget.value),
              documentUrl: buildDocumentUrl(budget.file_path),
            };
          });
        })
      );

      setBudgetCards(budgetsByTask.flat());
    } catch {
      setBudgetCards([]);
    } finally {
      setLoadingBudgets(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadProjects() {
      setLoadingProjects(true);

      try {
        const response = await axiosIns.get('/projects');
        const nextProjects: ProjectItem[] = response.data.projects?.map((project: any) => ({
          id: project.id,
          name: project.name,
        })) ?? [];

        if (!isMounted) return;

        const fallbackProjects = nextProjects.length > 0
          ? nextProjects
          : [{ id: 1, name: 'Puxadinho no Fundo do Quintal' }];

        setProjects(fallbackProjects);
        setSelectedProjectId(fallbackProjects[0]?.id ?? null);
      } catch {
        if (!isMounted) return;

        const fallbackProjects = [{ id: 1, name: 'Puxadinho no Fundo do Quintal' }];
        setProjects(fallbackProjects);
        setSelectedProjectId(fallbackProjects[0].id);
      } finally {
        if (isMounted) {
          setLoadingProjects(false);
        }
      }
    }

    loadProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadSelectedProjectBudgets() {
      if (!selectedProjectId) {
        setBudgetCards([]);
        return;
      }

      await loadBudgets(selectedProjectId);
      if (!isMounted) return;
    }

    loadSelectedProjectBudgets();

    return () => {
      isMounted = false;
    };
  }, [selectedProjectId, loadBudgets]);

  async function updateBudgetStatus(budgetId: number, taskId: number, status: 'aprovado' | 'recusado') {
    setSavingBudgetId(budgetId);

    try {
      const formData = new FormData();
      formData.append('_method', 'PUT');
      formData.append('status', status);

      await axiosIns.post(`/tasks/${taskId}/budgets/${budgetId}`, formData);
      await loadBudgets(selectedProjectId);
    } catch {
      setBudgetCards(prev => prev.map(card => {
        if (card.id !== budgetId) return card;

        return {
          ...card,
          status: 'pending',
          statusLabel: 'Aguardando',
        };
      }));
    } finally {
      setSavingBudgetId(null);
    }
  }

  const selectedProject = projects.find(project => project.id === selectedProjectId);
  const hasBudgets = budgetCards.length > 0;
  const selectedProjectName = selectedProject?.name ?? 'este projeto';
  const isLoading = loadingProjects || loadingBudgets;

  return (
    <div className="budget-page-shell">
      <Sidebar />

      <main className="budget-page-main">
        <Header />

        <section className="budget-page-content">
          <header className="budget-page-header">
            <h1 className="budget-page-title">Orçamentos do Cliente</h1>

            <div className="project-selector-block">
              <span className="project-selector-label">MEUS PROJETOS</span>
              <div className="project-selector-wrap">
                <select
                  className="project-selector"
                  value={selectedProjectId ?? ''}
                  onChange={(event) => setSelectedProjectId(Number(event.target.value))}
                  aria-label="Selecionar projeto"
                >
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="project-selector-icon" />
              </div>
            </div>
          </header>

          {isLoading && <p className="budget-page-sr-only">Carregando orçamentos...</p>}

          <div className="budget-grid">
            {hasBudgets ? budgetCards.map(card => (
              <article
                key={card.id}
                className={`budget-card budget-card--${statusTone(card.status)}`}
                role="button"
                tabIndex={0}
                aria-label={`Abrir historico do orcamento ${card.title}`}
                onClick={() => navigate(`/orcamentos/logs/${card.id}`)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    navigate(`/orcamentos/logs/${card.id}`);
                  }
                }}
              >
                <div className="budget-card-top" />

                <div className="budget-card-inner">
                  <h2 className="budget-card-title">{card.title}</h2>
                  <span className={`budget-card-status budget-card-status--${statusTone(card.status)}`}>
                    {card.statusLabel.toUpperCase()}
                  </span>

                  <div className="budget-card-divider" />

                  <p className="budget-card-date">{card.date}</p>
                  <span className="budget-card-chip">{card.supplier}</span>
                  <span className="budget-card-amount">{card.value}</span>
                  {card.documentUrl ? (
                    <a
                      href={card.documentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="budget-card-link"
                      onClick={(event) => event.stopPropagation()}
                    >
                      ↗ Visualizar o documento disponível
                    </a>
                  ) : (
                    <span className="budget-card-link">Documento não disponível</span>
                  )}
                </div>

                {card.status === 'pending' ? (
                  <div className="budget-card-actions">
                    <button
                      type="button"
                      className="budget-action-button budget-action-button--approve"
                      onClick={(event) => {
                        event.stopPropagation();
                        updateBudgetStatus(card.id, card.taskId, 'aprovado');
                      }}
                      disabled={savingBudgetId === card.id}
                    >
                      APROVAR
                    </button>
                    <button
                      type="button"
                      className="budget-action-button budget-action-button--reject"
                      onClick={(event) => {
                        event.stopPropagation();
                        updateBudgetStatus(card.id, card.taskId, 'recusado');
                      }}
                      disabled={savingBudgetId === card.id}
                    >
                      RECUSAR
                    </button>
                  </div>
                ) : (
                  <div className={`budget-card-footer budget-card-footer--${statusTone(card.status)}`}>
                    {card.statusLabel.toUpperCase()}
                  </div>
                )}
              </article>
            )) : (
              <article className="budget-card budget-card--gray">
                <div className="budget-card-top" />
                <div className="budget-card-inner">
                  <h2 className="budget-card-title">Sem orçamentos</h2>
                  <p className="budget-card-date">
                    Ainda não existem orçamentos cadastrados para {selectedProjectName}.
                  </p>
                </div>
              </article>
            )}
          </div>

          {selectedProject && <span className="budget-page-sr-only">Projeto selecionado: {selectedProject.name}</span>}
        </section>
      </main>
    </div>
  );
}