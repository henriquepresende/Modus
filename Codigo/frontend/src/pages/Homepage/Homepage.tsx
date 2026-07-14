import './Homepage.css';
import { AlertCircle, Calendar, TrendingUp, Users, Clock, Plus, MoreHorizontal, Package } from 'lucide-react';

export function Homepage() {
  const alerts = [
    {
      id: 1,
      icon: AlertCircle,
      title: 'Nova revisão de planta pendente',
      description: 'Residencial Vale Verde · Há 2h',
    },
    {
      id: 2,
      icon: Calendar,
      title: 'Reunião com cliente em 30min',
      description: 'Videochamada via MODUS Meet',
    },
  ];

  const stats = [
    {
      id: 1,
      label: 'PROJETOS ATIVOS',
      value: '12',
      subtitle: '+2 este mês',
      icon: TrendingUp,
      dark: true,
    },
    {
      id: 2,
      label: 'CLIENTES NOVOS',
      value: '05',
      subtitle: 'Mês: Abril',
      icon: Users,
      dark: false,
    },
    {
      id: 3,
      label: 'HORAS FATURADAS',
      value: '164',
      subtitle: 'Meta: 200h',
      icon: Clock,
      dark: false,
    },
  ];

  const projects = [
    {
      id: 1,
      name: 'Residencial Lumière',
      lastUpdate: 'Hoje, 09:15',
      status: 'Detalhamento Técnico',
    },
    {
      id: 2,
      name: 'Office Park Alpha',
      lastUpdate: 'Ontem',
      status: 'Aprovação de Materiais',
    },
    {
      id: 3,
      name: 'Casa da Encosta',
      lastUpdate: '3 dias atrás',
      status: 'Acompanhamento Local',
    },
  ];

  return (
    <div className="homepage">
      {/* Header */}
      <div className="homepage-header">
        <div>
          <h1 className="homepage-title">Bem-vindo, Usuário</h1>
          <p className="homepage-alerts-label">ALERTAS CRÍTICOS!</p>
        </div>
      </div>

      {/* Alerts and Stats */}
      <div className="homepage-top-section">
        {/* Alerts */}
        <div className="alerts-column">
          {alerts.map((alert) => {
            const Icon = alert.icon;
            return (
              <div key={alert.id} className="alert-card">
                <div className="alert-icon">
                  <Icon size={20} />
                </div>
                <div className="alert-content">
                  <h3 className="alert-title">{alert.title}</h3>
                  <p className="alert-description">{alert.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Stats */}
        <div className="stats-row">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.id}
                className={`stat-card ${stat.dark ? 'stat-card--dark' : ''}`}
              >
                <p className="stat-label">{stat.label}</p>
                <div className="stat-content">
                  <h2 className="stat-value">{stat.value}</h2>
                  <Icon className="stat-icon" size={24} />
                </div>
                <p className="stat-subtitle">{stat.subtitle}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Projects Section */}
      <div className="projects-section">
        <div className="projects-header">
          <div>
            <p className="projects-label">CARTEIRA DE TRABALHO</p>
            <h2 className="projects-title">Projetos Recentes</h2>
          </div>
          <button className="btn-new-project">
            <Plus size={18} />
            Novo Projeto
          </button>
        </div>

        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project.id} className="project-card">
              <div className="project-header-card">
                <div className="project-icon">
                  <Package size={28} />
                </div>
                <button className="project-menu">
                  <MoreHorizontal size={16} />
                </button>
              </div>

              <h3 className="project-name">{project.name}</h3>

              <div className="project-meta">
                <div className="project-meta-item">
                  <Clock size={14} />
                  <span>Última atualização: <strong>{project.lastUpdate}</strong></span>
                </div>
                <div className="project-meta-item">
                  <span>Status: <strong>{project.status}</strong></span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Homepage;