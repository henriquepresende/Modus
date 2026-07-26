import './TasksPage.css';
import { GraphGantt } from "../../features/task/GraphGantt/GraphGantt";
import { useCallback, useEffect, useState } from 'react';
import { AsideTasks } from '../../features/task/AsideTask/AsideTasks';
import { fetchProjeto } from '../../services/tasksService';
import { fetchBudgets } from '../../services/budgetService';
import type { IProject, ITask } from '../../services/interfacesTasks';
import { useNavigate, useParams } from 'react-router-dom';
import { ModalWarning } from '../../components/ModalWarning/ModalWarning';
import { ProjectIndicators } from '../../features/task/ProjectIndicators/ProjectIndicators';

export function TasksClientPage() {

    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // ── Abas ─────────────────────────────────────────────────
    const [activeTab, setActiveTab] = useState<'cronograma' | 'indicadores'>('cronograma');

    // ── Etapas colapsadas ────────────────────────────────────
    const [etapasColapsadas, setEtapasColapsadas] = useState<Set<number>>(new Set());

    // ── Projeto ──────────────────────────────────────────────
    const [projeto, setProjeto] = useState<IProject | null>(null);
    const [loading, setLoading] = useState(true);

    // ── Tarefa selecionada (somente leitura) ─────────────────
    const [taskSelecionada, setTaskSelecionada] = useState<ITask | null>(null);
    const [, setEtapaDaTaskSelecionada] = useState<number | null>(null);
    const [asideTaskIsOpen, setAsideTaskIsOpen] = useState(false);

    // ── Orçamentos (somente leitura) ─────────────────────────
    const [budgets, setBudgets] = useState<any[]>([]);

    // ── Alertas ──────────────────────────────────────────────
    const [modalIsOpen, setModalIsOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [subtitle, setSubtitle] = useState('');

    // ─────────────────────────────────────────────────────────
    // Carregar projeto
    // ─────────────────────────────────────────────────────────

    const carregarProjeto = useCallback(() => {
        setLoading(true);

        if (!id) {
            setTitle("ID inválido")
            setSubtitle("Não existe projeto com o ID informado")
            setModalIsOpen(true)
            return
        }

        fetchProjeto(id)
            .then(data => setProjeto(data))
            .catch(err => {
                setTitle(err.name);
                setSubtitle(err.message);
                setModalIsOpen(true);
            })
            .finally(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        carregarProjeto();
        console.log("pagina do cliente")
    }, [carregarProjeto]);

    const loadBudgets = useCallback(async (taskId: number) => {
        try {
            const data = await fetchBudgets(taskId);
            setBudgets(data);
            console.log(data)
        } catch (error) {
            console.error('Erro ao carregar orçamentos:', error);
        }
    }, []);

    useEffect(() => {
        if (taskSelecionada) {
            loadBudgets(Number(taskSelecionada.id));
        } else {
            setBudgets([]);
        }
    }, [taskSelecionada, loadBudgets]);


    function handleGanttTaskClick(task: ITask) {
        // Ignora clique em barras de etapa
        if (String(task.id).startsWith('etapa-')) return;

        const taskCompleta = projeto?.etapas
            ?.flatMap(e => e.tarefas)
            .find(t => Number(t.id) === Number(task.id));

        const etapa = projeto?.etapas
            ?.find(e => e.tarefas.some(t => Number(t.id) === Number(task.id)));

        setTaskSelecionada(taskCompleta ?? null);
        setEtapaDaTaskSelecionada(etapa?.id ?? null);
        setAsideTaskIsOpen(true);
    }

    // ─────────────────────────────────────────────────────────
    // Helpers
    // ─────────────────────────────────────────────────────────

    function toggleEtapa(etapaId: number) {
        setEtapasColapsadas(prev => {
            const novo = new Set(prev);
            novo.has(etapaId) ? novo.delete(etapaId) : novo.add(etapaId);
            return novo;
        });
    }

    function retornarStatus(status: string): string {
        const map: Record<string, string> = {
            em_andamento: 'Em andamento',
            concluido: 'Concluído',
            cancelado: 'Cancelado',
            atrasado: 'Atrasado',
        };
        return map[status] ?? '';
    }

    // ─────────────────────────────────────────────────────────
    // Tarefas formatadas para o Gantt
    // ─────────────────────────────────────────────────────────

    const ganttTasks = projeto?.etapas?.flatMap(etapa => {
        const colapsada = etapasColapsadas.has(etapa.id);
        const temTarefas = etapa.tarefas && etapa.tarefas.length > 0;

        if (!temTarefas) return [];

        return [
            {
                id: `etapa-${etapa.id}`,
                name: etapa.nome,
                start: new Date(etapa.tarefas[0]?.start),
                //adicionei esta linha
                end: new Date(etapa.tarefas.at(-1)?.end ?? etapa.tarefas[0]?.start ?? new Date()),
                status: '',
                type: [],
                progress: 0,
                dependencies: [],
                custom_class: 'etapa-bar',
                color: '#cccccc',
            },
            ...(colapsada ? [] : etapa.tarefas.map(t => ({
                id: t.id,
                name: t.name,
                start: new Date(t.start),
                end: new Date(t.end),
                status: t.status,
                important: t.important,
                type: t.type,
                dependencies: t.dependencies ?? [],
                responsible: t.responsaveis ?? [],
                progress: 0,
                color: t.type?.[0]?.cor,
            }))),
        ];
    });

    // ─────────────────────────────────────────────────────────
    // Render
    // ─────────────────────────────────────────────────────────

    if (loading && !projeto) return <p>Carregando...</p>;

    return (
        <>
            <div className='wrapper-graph'>
                {/* Navegação de abas */}
                <nav className='nav-graph' style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingRight: '20px' }}>
                    <div style={{ display: 'flex' }}>
                        <h4
                            className={activeTab === 'cronograma' ? 'selected' : 'not-selected'}
                            onClick={() => setActiveTab('cronograma')}
                            style={{ cursor: 'pointer' }}
                        >
                            TAREFAS DO PROJETO
                        </h4>
                        <h4
                            className={activeTab === 'indicadores' ? 'selected' : 'not-selected'}
                            onClick={() => setActiveTab('indicadores')}
                            style={{ cursor: 'pointer' }}
                        >
                            INDICADORES DO PROJETO
                        </h4>
                    </div>

                    {/* Botão de relatório visível apenas nos indicadores */}
                </nav>

                {/* Conteúdo da aba */}
                {activeTab === 'cronograma' ? (
                    <div className='container-graph'>

                        {/* Lista de etapas e tarefas */}
                        <aside className="aside-graph-left">
                            <div className='title-group'>
                                <h3 className='title-project'>{projeto?.nome}</h3>
                                <h5 className='title-project'>
                                    {projeto?.endereco.logradouro}, {projeto?.endereco.numero} - {projeto?.endereco.bairro}
                                </h5>
                            </div>

                            {projeto?.etapas?.flatMap(etapa => {
                                const colapsada = etapasColapsadas.has(etapa.id);
                                return [
                                    <button
                                        key={`etapa-${etapa.id}`}
                                        className={`etapa-header ${!colapsada ? 'aberta' : ''}`}
                                        onClick={() => toggleEtapa(etapa.id)}
                                    >
                                        <span className="chevron">›</span>
                                        <span>{etapa.nome}</span>
                                    </button>,
                                    ...(!colapsada ? etapa.tarefas.map(tarefa => (
                                        <div key={tarefa.id} className="tarefa-item">
                                            <div
                                                className="tarefa-bolinha"
                                                style={{ backgroundColor: tarefa.type?.[0]?.cor ?? '#ccc' }}
                                            />
                                            <span>{tarefa.type?.[0]?.nome}</span>
                                        </div>
                                    )) : []),
                                ];
                            })}
                        </aside>

                        {/* Gráfico Gantt — sem contextMenu (cliente não edita) */}
                        <GraphGantt
                            tasks={ganttTasks}
                            click={handleGanttTaskClick}
                            readonly={true}
                        />

                        {/* Painel lateral de informações — somente leitura */}
                        <AsideTasks
                            nomeTask={taskSelecionada?.name ?? ''}
                            isOpen={asideTaskIsOpen}
                            onCancel={() => {
                                setAsideTaskIsOpen(false);
                                setTaskSelecionada(null);
                            }}
                            infoBasica={
                                <>
                                    <div className="modal-card">
                                        <p className="modal-card-inner">Status Geral</p>
                                        <p className="modal-card-inner">{retornarStatus(taskSelecionada?.status ?? '')}</p>
                                    </div>
                                    <div className="modal-card">
                                        <p className="modal-card-inner">Entrega</p>
                                        <p className="modal-card-inner">
                                            {taskSelecionada?.end
                                                ? new Date(taskSelecionada.end).toLocaleDateString('pt-BR')
                                                : ''}
                                        </p>
                                    </div>
                                </>
                            }
                            orcamentos={
                                <>
                                    {budgets.length === 0 ? (
                                        <p style={{ fontSize: '0.85rem', color: '#888', textAlign: 'center', margin: '20px 0' }}>
                                            Nenhum orçamento cadastrado.
                                        </p>
                                    ) : (
                                        budgets.map((budget, index) => (
                                            <div key={budget.id}
                                                onClick={() => window.open(`http://localhost/storage/${budget.file_path}`, '_blank')}
                                                style={{ cursor: 'pointer' }}
                                                className='budget-card'>
                                                <div className="budget-card-content">
                                                    <span className="budget-title">ORÇAMENTO {index + 1}</span>
                                                    <span className="budget-supplier">{budget.supplier}</span>
                                                    <span className="budget-value">
                                                        {Number(budget.value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                                    </span>
                                                    <span>{budget.status}</span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </>
                            }
                            // Cliente não vê checkboxes de statusl
                            status={null}
                        />
                    </div>
                ) : (
                    <ProjectIndicators />
                )}
            </div>

            <ModalWarning
                isOpen={modalIsOpen}
                titulo={title}
                subtitulo={subtitle}
                onCancel={() => {
                    setModalIsOpen(false)
                    navigate('/projects');
                }}
            />
        </>
    );
}