import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Sidebar } from '../../auth/pages/Sidebar';
import { Header } from '../../auth/pages/Header';
import axiosIns from '../../services/axios';
import '../styles/ClientBudgetsPage.css';

interface ProjectItem {
  id: number;
  name: string;
}

type BudgetCardStatus = 'pending' | 'approved' | 'rejected';

interface BudgetCardItem {
  id: number;
  title: string;
  statusLabel: string;
  status: BudgetCardStatus;
  date: string;
  supplier: string;
  value: string;
}

const budgetCards: BudgetCardItem[] = [
  {
    id: 1,
    title: 'Orçamento das\nPortas da Casinha',
    statusLabel: 'Aguardando',
    status: 'pending',
    date: '18/06/2026',
    supplier: 'Marcenaria do seu Carlos',
    value: 'R$2034,76',
  },
  {
    id: 2,
    title: 'Orçamento das\nPortas da Casinha',
    statusLabel: 'Aguardando',
    status: 'pending',
    date: '18/06/2026',
    supplier: 'Marcenaria do seu Carlos',
    value: 'R$2034,76',
  },
  {
    id: 3,
    title: 'Orçamento das\nPortas da Casinha',
    statusLabel: 'Aprovado',
    status: 'approved',
    date: '18/06/2026',
    supplier: 'Marcenaria do seu Carlos',
    value: 'R$2034,76',
  },
  {
    id: 4,
    title: 'Orçamento das\nPortas da Casinha',
    statusLabel: 'Aprovado',
    status: 'approved',
    date: '18/06/2026',
    supplier: 'Marcenaria do seu Carlos',
    value: 'R$2034,76',
  },
  {
    id: 5,
    title: 'Orçamento das\nPortas da Casinha',
    statusLabel: 'Aprovado',
    status: 'approved',
    date: '18/06/2026',
    supplier: 'Marcenaria do seu Carlos',
    value: 'R$2034,76',
  },
  {
    id: 6,
    title: 'Orçamento das\nPortas da Casinha',
    statusLabel: 'Recusado',
    status: 'rejected',
    date: '18/06/2026',
    supplier: 'Marcenaria do seu Carlos',
    value: 'R$2034,76',
  },
];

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

export function ClientBudgetsPage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProjects() {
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
      }
    }

    loadProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedProject = projects.find(project => project.id === selectedProjectId);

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

          <div className="budget-grid">
            {budgetCards.map(card => (
              <article key={card.id} className={`budget-card budget-card--${statusTone(card.status)}`}>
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
                  <a href="#" className="budget-card-link" onClick={(event) => event.preventDefault()}>
                    ↗ Visualizar o documento disponível
                  </a>
                </div>

                {card.status === 'pending' ? (
                  <div className="budget-card-actions">
                    <button type="button" className="budget-action-button budget-action-button--approve">
                      APROVAR
                    </button>
                    <button type="button" className="budget-action-button budget-action-button--reject">
                      RECUSAR
                    </button>
                  </div>
                ) : (
                  <div className={`budget-card-footer budget-card-footer--${statusTone(card.status)}`}>
                    {card.statusLabel.toUpperCase()}
                  </div>
                )}
              </article>
            ))}
          </div>

          {selectedProject && <span className="budget-page-sr-only">Projeto selecionado: {selectedProject.name}</span>}
        </section>
      </main>
    </div>
  );
}