import { useEffect, useState, useRef } from 'react';
import { CheckCircle2, Clock, AlertCircle, Zap, Download } from 'lucide-react';
import axiosIns from '../../../services/axios';
import axios from 'axios';
import './ProjectIndicators.css';
import { useParams } from 'react-router-dom';

// 1. Tipo para o estado 'completionRate'
interface CompletionRateData {
    completion_rate: string;
    total_tasks: number;
    completed_tasks: number;
}

// 2. Tipo para o estado 'tasksByStatus'
interface StatusItem {
    status: 'em_andamento' | 'concluido' | 'cancelado' | 'atrasado' | string;
    count: number;
}

interface TasksByStatusData {
    data: StatusItem[];
}

// 3. Tipo para o estado 'progressByStep'
interface StepItem {
    step_name: string;
    completed: number;
    total: number;
    progress_percentage: number;
}

interface ProgressByStepData {
    data: StepItem[];
}

export function ProjectIndicators() {
    const { id } = useParams();

    const [completionRate, setCompletionRate] = useState<CompletionRateData | null>(null);
    const [tasksByStatus, setTasksByStatus] = useState<TasksByStatusData | null>(null);
    const [progressByStep, setProgressByStep] = useState<ProgressByStepData | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [exporting, setExporting] = useState(false);
    const [exportSuccess, setExportSuccess] = useState(false);
    const exportButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        fetchIndicators();
    }, [id]);

    const fetchIndicators = async () => {
        try {
            setLoading(true);
            setError(null);

            // Buscar os 3 indicadores com axios
            const [rateRes, statusRes, stepsRes] = await Promise.all([
                axiosIns.get(`/projects/${id}/indicators/completion-rate`),
                axiosIns.get(`/projects/${id}/indicators/tasks-by-status`),
                axiosIns.get(`/projects/${id}/indicators/progress-by-step`)
            ]);

            setCompletionRate(rateRes.data);
            setTasksByStatus(statusRes.data);
            setProgressByStep(stepsRes.data);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || err.message || 'Erro ao buscar indicadores');
                console.error('Erro ao buscar indicadores:', err);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleExportCSV = async () => {
        try {
            setExporting(true);
            setExportSuccess(false);

            // Buscar o CSV com axios
            const response = await axiosIns.get(`/projects/${id}/reports/export-excel`, {
                responseType: 'blob' // Importante: blob para arquivo
            });

            // Criar URL do blob
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;

            // Nome do arquivo com data e hora
            const now = new Date();
            const timestamp = now.toISOString().split('T')[0]; // YYYY-MM-DD
            link.setAttribute('download', `relatorio_projeto_${id}_${timestamp}.csv`);

            // Disparar download
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);

            // Mostrar mensagem de sucesso
            setExportSuccess(true);
            setTimeout(() => setExportSuccess(false), 3000); // Desaparecer após 3s
        } catch (err) {
            const error = err as any;
            console.error('Erro ao exportar:', error);
            setError(error.response?.data?.message || 'Erro ao exportar CSV');
        } finally {
            setExporting(false);
        }
    };

    const handleMouseEnter = () => {
        if (!exporting && exportButtonRef.current) {
            exportButtonRef.current.style.backgroundColor = '#1e3a5f';
        }
    };

    const handleMouseLeave = () => {
        if (!exporting && exportButtonRef.current) {
            exportButtonRef.current.style.backgroundColor = '#2F5597';
        }
    };

    if (loading) {
        return (
            <div className="indicators-container">
                <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                    <div style={{ marginBottom: '16px' }}>Carregando indicadores...</div>
                    <div style={{ fontSize: '0.8rem' }}>Buscando dados do servidor</div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="indicators-container">
                <div style={{ textAlign: 'center', padding: '40px', color: '#EF4444' }}>
                    <div style={{ marginBottom: '8px' }}>❌ Erro ao carregar</div>
                    <div style={{ fontSize: '0.8rem' }}>{error}</div>
                    <button
                        onClick={fetchIndicators}
                        style={{
                            marginTop: '16px',
                            padding: '8px 16px',
                            backgroundColor: '#2F5597',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.8rem'
                        }}
                    >
                        Tentar Novamente
                    </button>
                </div>
            </div>
        );
    }

    // Calcular dados para exibição
    const completionPercent = parseFloat(completionRate?.completion_rate?.replace('%', '') || '0');
    const totalTasks = completionRate?.total_tasks || 0;
    const completedTasks = completionRate?.completed_tasks || 0;

    // Mapa de configuração para status
    const statusMap = {
        'em_andamento': { label: 'Em Andamento', color: '#3B6aa0', icon: Clock },
        'concluido': { label: 'Concluído', color: '#10B981', icon: CheckCircle2 },
        'cancelado': { label: 'Cancelado', color: '#EF4444', icon: AlertCircle },
        'atrasado': { label: 'Atrasado', color: '#F59E0B', icon: AlertCircle }
    };

    const statusData = tasksByStatus?.data || [];
    const stepsData = progressByStep?.data || [];

    return (
        <div className="indicators-container">

            {/* --- HEADER COM TÍTULO E BOTÃO EXPORTAR --- */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
                paddingBottom: '16px',
                borderBottom: '1px solid #E5E7EB'
            }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1A1A1A', margin: 0 }}>
                    Indicadores do Projeto
                </h2>

                {/* Botão de Exportar */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    {exportSuccess && (
                        <div style={{
                            padding: '8px 12px',
                            backgroundColor: '#D1FAE5',
                            color: '#065F46',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}>
                            ✅ CSV exportado com sucesso!
                        </div>
                    )}

                    <button
                        ref={exportButtonRef}
                        onClick={handleExportCSV}
                        disabled={exporting}
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '10px 16px',
                            backgroundColor: exporting ? '#CBD5E1' : '#2F5597',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: exporting ? 'not-allowed' : 'pointer',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                            transition: 'background-color 0.2s',
                            opacity: exporting ? 0.7 : 1
                        }}
                    >
                        <Download size={16} />
                        {exporting ? 'Exportando...' : 'Exportar CSV'}
                    </button>
                </div>
            </div>

            {/* --- TOP CARDS GRID --- */}
            <div className="ind-top-grid">

                {/* 1. Taxa de Conclusão */}
                <div className="ind-card">
                    <div className="ind-card-header">
                        <span>TAXA DE CONCLUSÃO</span>
                        <div className="ind-icon-wrapper"><CheckCircle2 size={16} color="#2F5597" /></div>
                    </div>
                    <h2 className="ind-value">{completionPercent.toFixed(2)}%</h2>
                    <div className="ind-progress-bg">
                        <div className="ind-progress-fill" style={{ width: `${completionPercent}%` }}></div>
                    </div>
                    <span className="ind-subtitle">{completedTasks} de {totalTasks} tarefas concluídas</span>
                </div>

                {/* 2. Total de Tarefas */}
                <div className="ind-card">
                    <div className="ind-card-header">
                        <span>TOTAL DE TAREFAS</span>
                        <div className="ind-icon-wrapper"><Zap size={16} color="#2F5597" /></div>
                    </div>
                    <h2 className="ind-value">{totalTasks}</h2>
                    <div className="ind-tag ind-tag-success">
                        <div className="ind-dot"></div> ATIVAS
                    </div>
                </div>

                {/* 3. Tarefas Concluídas */}
                <div className="ind-card">
                    <div className="ind-card-header">
                        <span>CONCLUÍDAS</span>
                        <div className="ind-icon-wrapper"><CheckCircle2 size={16} color="#10B981" /></div>
                    </div>
                    <h2 className="ind-value">{completedTasks}</h2>
                    <span className="ind-subtitle">Tarefas finalizadas com sucesso</span>
                </div>

                {/* 4. Em Andamento */}
                <div className="ind-card">
                    <div className="ind-card-header">
                        <span>EM ANDAMENTO</span>
                        <div className="ind-icon-wrapper"><Clock size={16} color="#3B6aa0" /></div>
                    </div>
                    <h2 className="ind-value">
                        {statusData.find((s: StatusItem) => s.status === 'em_andamento')?.count || 0}
                    </h2>
                    <span className="ind-subtitle">Tarefas sendo executadas</span>
                </div>

            </div>

            {/* --- CHARTS GRID --- */}
            <div className="ind-charts-grid">

                {/* Gráfico de Barras - Progresso por Etapa */}
                <div className="ind-chart-card ind-bars-card">
                    <div className="ind-chart-header">
                        <h3>PROGRESSO POR ETAPA</h3>
                        <div className="ind-legend">
                            <div className="ind-leg-item">
                                <div className="ind-leg-color" style={{ background: '#3B6aa0' }}></div>
                                Concluído
                            </div>
                            <div className="ind-leg-item">
                                <div className="ind-leg-color" style={{ background: '#Dbe2ea' }}></div>
                                Pendente
                            </div>
                        </div>
                    </div>

                    <div className="ind-bar-list">
                        {stepsData && stepsData.length > 0 ? (
                            stepsData.map((step: StepItem, idx: number) => (
                                <div key={idx} className="ind-bar-item">
                                    <div className="ind-bar-label">
                                        {step.step_name.toUpperCase()}
                                        <span>{step.completed}/{step.total}</span>
                                    </div>
                                    <div className="ind-bar-track">
                                        <div
                                            className="ind-bar-fill"
                                            style={{ width: `${step.progress_percentage}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: '#666', fontSize: '0.75rem' }}>Nenhuma etapa cadastrada</p>
                        )}
                    </div>
                </div>

                {/* Gráfico de Rosca - Distribuição de Status */}
                <div className="ind-chart-card ind-donut-card">
                    <h3>DISTRIBUIÇÃO DE STATUS</h3>
                    <div className="ind-donut-wrapper">
                        <div
                            className="ind-donut-chart"
                            style={{
                                background: `conic-gradient(
                                    #3B6aa0 0% ${completionPercent}%, 
                                    #Dbe2ea ${completionPercent}% 100%
                                )`
                            }}
                        >
                            <div className="ind-donut-inner">
                                <h2>{completionPercent.toFixed(0)}%</h2>
                                <span>CONCLUÍDO</span>
                            </div>
                        </div>
                    </div>

                    {/* Legenda de Status */}
                    <div style={{ marginTop: '16px', width: '100%' }}>
                        {statusData && statusData.length > 0 ? (
                            statusData.map((status: StatusItem, idx: number) => {
                                const config = statusMap[status.status as keyof typeof statusMap];
                                return (
                                    <div key={idx} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        fontSize: '0.7rem',
                                        marginBottom: '8px',
                                        color: '#666'
                                    }}>
                                        <div style={{
                                            width: '10px',
                                            height: '10px',
                                            borderRadius: '2px',
                                            backgroundColor: config?.color || '#999'
                                        }}></div>
                                        <span>{config?.label || status.status}: {status.count}</span>
                                    </div>
                                );
                            })
                        ) : (
                            <p style={{ fontSize: '0.7rem', color: '#999' }}>Nenhuma tarefa</p>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}