import './TasksPage.css';
import { Check, Banknote, Plus, Hand, Pencil, FolderPlus, ChevronRight } from 'lucide-react';
import { GraphGantt } from "../../features/task/GraphGantt/GraphGantt"; //grafico
import { useCallback, useEffect, useState, useRef } from 'react';
import { AsideTasks } from '../../features/task/AsideTask/AsideTasks'; //barra da direita
import { fetchProjeto, editarTarefa, cadastrarTarefa, deletarTarefa } from '../../services/tasksService';
import { fetchBudgets, cadastrarBudget, editarBudget, deletarBudget } from '../../services/budgetService';
import type { IProject, ITask } from '../../services/interfacesTasks'; //cliente de requisição
import { TaskModal } from '../../features/task/TaskModal/TaskModal'; //editar e cadastrar
import { useNavigate, useParams } from 'react-router-dom';
import { ModalWarning } from '../../components/ModalWarning/ModalWarning';

// IMPORTAÇÕES NOVAS PARA ORÇAMENTO E INDICADORES
import { BudgetModal } from '../../features/task/BudgetModal/BudgetModal';
import { ProjectIndicators } from '../../features/task/ProjectIndicators/ProjectIndicators';
import { ProjectLogs } from '../../features/task/ProjectLogs/ProjectLogs';
//import { API_BASE_URL } from '../../config/api.config';
//import axiosIns from '../../services/axios';
import { useAuth } from '../../context/AuthContext';

type ToolbarMode = 'info' | 'edit' | 'budget' | 'file' | 'add';

export function TasksArchitectPage() {

    const { user } = useAuth();
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>()

    // Controle de abas
    const [activeTab, setActiveTab] = useState<'cronograma' | 'indicadores' | 'logs'>('cronograma');

    // ════ TOOLBAR MÓVEL - APENAS ESTAS LINHAS FORAM ADICIONADAS ════
    const [toolbarPos, setToolbarPos] = useState<{ right?: number; top?: string; left?: number }>({ right: 24, top: '50%' });
    const [isDragging, setIsDragging] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const toolbarRef = useRef<HTMLDivElement>(null);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (!toolbarRef.current) return;
        e.preventDefault();
        setIsDragging(true);
        const rect = toolbarRef.current.getBoundingClientRect();
        setDragOffset({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    };

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!isDragging) return;

        const newX = e.clientX - dragOffset.x;
        const newY = e.clientY - dragOffset.y;

        setToolbarPos({
            right: undefined,
            top: `${newY}px`,
            left: newX,
        });
    }, [isDragging, dragOffset]);

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging, handleMouseMove]);
    // ════ FIM TOOLBAR MÓVEL ════

    const [budgetTaskId, setBudgetTaskId] = useState<number | null>(null);
    //toolbar
    const [activeMode, setActiveMode] = useState<ToolbarMode>('info');
    //etapasColapsadas
    const [etapasColapsadas, setEtapasColapsadas] = useState<Set<number>>(new Set());

    //modais
    const [asideTaskIsOpen, setAsideTaskIsOpen] = useState(false);
    const [editModalIsOpen, setEditModalIsOpen] = useState(false);
    const [registerModalIsOpen, setRegisterModalIsOpen] = useState(false);

    //projeto salvo
    const [projeto, setProjeto] = useState<IProject | null>(null);
    const [etapaDaTaskSelecionada, setEtapaDaTaskSelecionada] = useState<number | null>(null);
    const [taskSelecionada, setTaskSelecionada] = useState<ITask | null>(null);
    const [taskParaEditar, setTaskParaEditar] = useState<ITask | null>(null);
    const [loading, setLoading] = useState(true);
    const [etapaDoTaskParaEditar, setEtapaDoTaskParaEditar] = useState<number | null>(null);

    //modal warning
    const [modalIsOpen, setModalIsOpen] = useState(false)
    const [subtitle, setSubtitle] = useState('')
    const [title, setTitle] = useState('')

    //budget
    const [budgets, setBudgets] = useState<any[]>([]);
    const [budgetModalIsOpen, setBudgetModalIsOpen] = useState(false);
    const [budgetParaEditar, setBudgetParaEditar] = useState<any | null>(null);

    const [filtroMinhasTarefas, setFiltroMinhasTarefas] = useState(false);

    //const [fileModalIsOpen, setFileModalIsOpen] = useState(false);

    //logica projetos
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
                setTitle(err.name)
                setSubtitle(err.message)
                setModalIsOpen(true)
            })
            .finally(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        carregarProjeto();
        console.log("Pagina do arquiteto");
    }, [carregarProjeto]);

    //logica tarefas
    function handleGanttTaskClick(task: ITask) {

        const taskIdStr = String(task.id);
        if (taskIdStr.startsWith('etapa-')) return;

        // Busca dados completos da tarefa e da etapa
        const taskCompleta = projeto?.etapas
            ?.flatMap(e => e.tarefas)
            .find(t => Number(t.id) === Number(task.id));

        const etapa = projeto?.etapas
            ?.find(e => e.tarefas.some(t => Number(t.id) === Number(task.id)));

        switch (activeMode) {
            case 'info':
                setTaskSelecionada(taskCompleta ?? null);
                setEtapaDaTaskSelecionada(etapa?.id ?? null);
                setAsideTaskIsOpen(true);
                break;

            case 'edit':
                setTaskParaEditar(taskCompleta ?? null);
                setEtapaDoTaskParaEditar(etapa?.id ?? null);
                setEditModalIsOpen(true);
                break;

            case 'budget':
                setTaskSelecionada(taskCompleta ?? null);
                setEtapaDaTaskSelecionada(etapa?.id ?? null);
                setBudgetTaskId(Number(taskCompleta?.id));
                setBudgetParaEditar(null);
                setBudgetModalIsOpen(true);
                break;

            case 'file':
                setTaskSelecionada(taskCompleta ?? null);
                setEtapaDaTaskSelecionada(etapa?.id ?? null);
                //setFileModalIsOpen(true);
                break;

            case 'add':
                break;
        }
    }

    /*
    function buscarTask(id: string): ITask | undefined {
        return projeto?.etapas
            .flatMap(e => e.tarefas)
            .find(t => Number(t.id) === Number(id));
    }*/

    function toggleEtapa(etapaId: number) {
        setEtapasColapsadas(prev => {
            const novo = new Set(prev);
            novo.has(etapaId) ? novo.delete(etapaId) : novo.add(etapaId);
            return novo;
        });
    }

    function atualizarTaskLocal(tarefaAtualizada: Partial<ITask>) {
        setProjeto(prev => {
            if (!prev) return prev;
            return {
                ...prev,
                etapas: prev.etapas?.map(etapa => ({
                    ...etapa,
                    tarefas: etapa.tarefas.map(t =>
                        t.id === tarefaAtualizada.id
                            ? { ...t, ...tarefaAtualizada }
                            : t
                    ),
                })),
            };
        });
    }

    function retornarStatus(status: string): string {
        switch (status) {
            case "em_andamento": return "Em andamento";
            case "concluido": return "Concluído";
            case "cancelado": return "Cancelado";
            case "atrasado": return "Atrasado";
            default: return "";
        }
    }

    async function atualizarStatus(novoStatus: string) {
        if (!taskSelecionada) return;

        const payload = {
            status: novoStatus
        }

        try {
            if (!etapaDaTaskSelecionada) return;
            const tarefaAtualizada = await editarTarefa(taskSelecionada.id, etapaDaTaskSelecionada, payload);

            atualizarTaskLocal(tarefaAtualizada);
            setTaskSelecionada(tarefaAtualizada);
        } catch (err) {
            console.error('Erro ao salvar', err);
        }
    }

    async function handleDelete(etapaId: number, tarefaId: number) {
        setLoading(true);

        try {
            await deletarTarefa(etapaId, tarefaId);
            carregarProjeto();
        } catch (err: any) {
            setTitle(err.name);
            setSubtitle(err.message);
            setModalIsOpen(true);
        } finally {
            setLoading(false);
        }
    }

    async function handleEdit(formData: any) {
        const payload = {
            name: formData.name,
            status: formData.status,
            date_end: formData.end,
        }

        const etapaId = Number(formData.etapa);
        const taskId = Number(taskParaEditar?.id)
        setLoading(true);
        try {
            await editarTarefa(taskId, etapaId, payload);
            carregarProjeto();
            setEditModalIsOpen(false);
            setTaskParaEditar(null);
        } catch (err: any) {
            setTitle(err.name);
            setSubtitle(err.message);
            setModalIsOpen(true);
        } finally {
            setLoading(false);
        }
    }

    async function handleRegister(formData: any) {

        const payload = {
            name: formData.name,
            date_start: formData.start,
            date_end: formData.end,
            status: formData.status,
            is_important: formData.is_important ?? false,
            type_id: Number(formData.tipo),
            dependencies: formData.dependencies.map(String),
            architects: formData.responsaveis.map(Number)
        };
        const etapaId = Number(formData.etapa);
        setLoading(true);

        try {
            await cadastrarTarefa(etapaId, payload);
            carregarProjeto()
        } catch (err: any) {
            setTitle(err.name);
            setSubtitle(err.message);
            setModalIsOpen(true);
        } finally {
            setLoading(false);
        }
    }

    const etapasFiltradas = filtroMinhasTarefas
        ? projeto?.etapas
            ?.map(etapa => ({
                ...etapa,
                tarefas: etapa.tarefas.filter(t =>
                    // Compara o array de IDs da tarefa com o ID do usuário logado
                    t.responsaveis?.includes(String(user?.id))
                ),
            }))
            // Remove do cronograma as etapas que ficarem sem nenhuma tarefa do usuário
            .filter(etapa => etapa.tarefas.length > 0)
        : projeto?.etapas;

    // 2. Transforma os dados filtrados no formato que o Gráfico de Gantt espera
    const ganttTasks = etapasFiltradas?.flatMap(etapa => {
        const colapsada = etapasColapsadas.has(etapa.id);
        const temTarefas = etapa.tarefas && etapa.tarefas.length > 0;

        if (!temTarefas) return [];

        return [
            // Linha que representa o Grupo/Etapa no Gantt
            {
                id: `etapa-${etapa.id}`,
                name: etapa.nome,
                start: new Date(etapa.tarefas[0]?.start),
                end: new Date(etapa.tarefas.at(-1)?.end ?? etapa.tarefas[0]?.start ?? new Date()),
                status: '',
                type: [],
                progress: 0,
                dependencies: [],
                custom_class: 'etapa-bar',
                color: '#cccccc',
            },
            // Linhas das tarefas individuais daquela etapa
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

    //logica orçamento
    const loadBudgets = useCallback(async (taskId: number) => {
        try {
            const data = await fetchBudgets(taskId);
            setBudgets(data);
        } catch (error) {
            console.error('Erro ao carregar orçamentos: ', error);
        }
    }, []);

    useEffect(() => {
        if (taskSelecionada) {
            loadBudgets(Number(taskSelecionada.id));
        }
    }, [taskSelecionada, loadBudgets]);

    /*
    function handleOpenAddBudget() {
        setBudgetParaEditar(null);
        setBudgetTaskId(Number(taskSelecionada?.id));
        setBudgetModalIsOpen(true);
    }*/

    function handleOpenEditBudget(budget: any) {
        setBudgetParaEditar(budget);
        setBudgetTaskId(Number(taskSelecionada?.id));
        setBudgetModalIsOpen(true);
    }

    async function handleSaveBudget(formData: FormData) {
        if (!budgetTaskId) return;

        setLoading(true);

        try {
            if (budgetParaEditar) {
                await editarBudget(budgetTaskId, budgetParaEditar.id, formData);
            } else {
                await cadastrarBudget(budgetTaskId, formData);
            }
            await loadBudgets(budgetTaskId);
            setBudgetModalIsOpen(false);
        } catch (error: any) {
            setTitle('Erro no orçamento');
            setSubtitle(error.response?.data?.message || 'Tente novamente.');
            setModalIsOpen(true);
        } finally {
            setLoading(false);
        }
    }

    async function handleDeleteBudget(budgetId: number) {
        if (!budgetTaskId) return;
        setLoading(true);
        const taskId = budgetTaskId
        try {
            await deletarBudget(taskId, budgetId);
            await loadBudgets(taskId);
            setBudgetModalIsOpen(false);
        } catch (error: any) {
            setTitle('Erro ao deletar');
            setSubtitle(error.response?.data?.message || 'Tente novamente.');
            setModalIsOpen(true);
        } finally {
            setLoading(false);
        }
    }

    //retorno do componente
    if (loading && !projeto) return <p>Carregando...</p>;

    return (
        <>
            {/* Navegação de Abas */}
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
                    <h4
                        className={activeTab === 'logs' ? 'selected' : 'not-selected'}
                        onClick={() => setActiveTab('logs')}
                        style={{ cursor: 'pointer' }}
                    >
                        LOGS DO PROJETO
                    </h4>
                </div>
            </nav>

            {/* Conteúdo Dinâmico com base na aba selecionada */}
            {activeTab === 'cronograma' ? (
                <div className='container-graph'>
                    <aside className="aside-graph-left">
                        <div className='title-group'>
                            <h3 className='title-project'>{projeto?.nome}</h3>
                            <h5 className='title-project'>{projeto?.endereco.logradouro + "," + projeto?.endereco.numero + " - " + projeto?.endereco.bairro}</h5>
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

                    <GraphGantt
                        tasks={ganttTasks}
                        click={handleGanttTaskClick}
                        readonly={false}
                    />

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
                                        {taskSelecionada?.end ? new Date(taskSelecionada.end).toLocaleDateString('pt-BR') : ''}
                                    </p>
                                </div>
                            </>
                        }
                        orcamentos={
                            <>
                                {budgets.length === 0 ? (
                                    <p style={{ fontSize: '0.85rem', color: '#888', textAlign: 'center', margin: '20px 0' }}>Nenhum orçamento cadastrado.</p>
                                ) : (
                                    budgets.map((budget, index) => (
                                        <div
                                            key={budget.id}
                                            className='budget-card'
                                            onClick={() => handleOpenEditBudget(budget)}
                                        >
                                            <div className="budget-card-content">
                                                <span className="budget-title">ORÇAMENTO {index + 1}</span>
                                                <span className="budget-supplier">{budget.supplier}</span>
                                                <span className="budget-value">
                                                    {Number(budget.value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                                </span>
                                                <span>{budget.status}</span>
                                            </div>
                                            <ChevronRight size={20} color="#B0BEC5" />
                                        </div>
                                    ))
                                )}
                            </>
                        }
                        status={
                            <>
                                <label className="check-button">
                                    <input
                                        type="checkbox"
                                        checked={taskSelecionada?.status === 'concluido'}
                                        onChange={() => atualizarStatus('concluido')}
                                    />
                                    <span>Concluída</span>
                                </label>

                                <label className="check-button">
                                    <input
                                        type="checkbox"
                                        checked={taskSelecionada?.status === 'cancelado'}
                                        onChange={() => atualizarStatus('cancelado')}
                                    />
                                    <span>Cancelada</span>
                                </label>
                            </>
                        }
                    />
                </div>
            ) : activeTab === 'indicadores' ? (
                <ProjectIndicators />
            ) : (
                <ProjectLogs projectId={id} />
            )}

            <section className='notification-section'>
                <h3>Próximos Alertas e Notificações</h3>
                <div className='notification-div'>
                    <article className='notification'>
                        <h4>NOME DA NOTIFICAÇÃO</h4>
                        <span>Corpo da notificação</span>
                    </article>
                    <article className='notification'>
                        <h4>NOME DA NOTIFICAÇÃO</h4>
                        <span>Corpo da notificação</span>
                    </article>
                    <article className='notification'>
                        <h4>NOME DA NOTIFICAÇÃO</h4>
                        <span>Corpo da notificação</span>
                    </article>
                    <article className='notification'>
                        <h4>NOME DA NOTIFICAÇÃO</h4>
                        <span>Corpo da notificação</span>
                    </article>
                </div>
            </section>

            {/* A toolbar só aparece se estiver na aba do cronograma */}
            {activeTab === 'cronograma' && (
                <aside
                    ref={toolbarRef}
                    className="toolbar"
                    style={{
                        position: 'fixed',
                        right: toolbarPos.right !== undefined ? `${toolbarPos.right}px` : 'auto',
                        top: toolbarPos.top,
                        left: toolbarPos.left !== undefined ? `${toolbarPos.left}px` : 'auto',
                        cursor: isDragging ? 'grabbing' : 'grab',
                        zIndex: 999,
                        userSelect: 'none',
                        WebkitUserSelect: 'none',
                    }}
                    onMouseDown={handleMouseDown}
                >
                    <ul className="toolbar-list">
                        <li>
                            <button
                                className={`toolbar-btn ${activeMode === 'info' ? 'active' : ''}`}
                                aria-label="Informações"
                                onClick={() => setActiveMode('info')}
                            >
                                <Hand />
                            </button>
                        </li>
                        <li>
                            <button
                                className={`toolbar-btn ${activeMode === 'edit' ? 'active' : ''}`}
                                aria-label="Editar"
                                onClick={() => setActiveMode('edit')}
                            >
                                <Pencil />
                            </button>
                        </li>
                        <li>
                            <button
                                className={`toolbar-btn ${activeMode === 'budget' ? 'active' : ''}`}
                                aria-label="Financeiro"
                                onClick={() => setActiveMode('budget')}
                            >
                                <Banknote />
                            </button>
                        </li>
                        <li>
                            <button
                                className={`toolbar-btn ${activeMode === 'file' ? 'active' : ''}`}
                                aria-label="Arquivos"
                                onClick={() => setActiveMode('file')}
                            >
                                <FolderPlus />
                            </button>
                        </li>
                        <li>
                            <button
                                className={`toolbar-btn ${activeMode === 'add' ? 'active' : ''}`}
                                aria-label="Adicionar novo"
                                onClick={() => {
                                    setActiveMode('add')
                                    setRegisterModalIsOpen(true)
                                }}
                            >
                                <Plus />
                            </button>
                        </li>
                        <li>
                            <button
                                className={`toolbar-btn ${filtroMinhasTarefas ? 'active' : ''}`}
                                aria-label="Suas tarefas"
                                title="Suas tarefas"
                                onClick={() => setFiltroMinhasTarefas(prev => !prev)}
                            >
                                <Check />
                            </button>
                        </li>
                    </ul>
                </aside>
            )}

            {/* MODAL DE ORÇAMENTO */}
            <BudgetModal
                isOpen={budgetModalIsOpen}
                onClose={() => setBudgetModalIsOpen(false)}
                onSave={handleSaveBudget}
                onDelete={handleDeleteBudget}
                budgetParaEditar={budgetParaEditar}
            />

            {/*MODAL EDIÇÃO*/}
            {editModalIsOpen && (
                <div className="modal-overlay" onClick={() => { setEditModalIsOpen(false) }}>
                    <TaskModal
                        projeto={projeto}
                        taskParaEditar={taskParaEditar}
                        onSubmit={handleEdit}
                        onCancel={() => {
                            setEditModalIsOpen(false);
                            setTaskParaEditar(null);
                        }}
                        onDelete={() => {
                            if (taskParaEditar && etapaDoTaskParaEditar) handleDelete(etapaDoTaskParaEditar, Number(taskParaEditar.id));
                            setEditModalIsOpen(false);
                        }}
                    />
                </div>
            )}

            {/*MODAL REGISTRO*/}
            {registerModalIsOpen && (
                <div className="modal-overlay" onClick={() => {
                    setTaskParaEditar(null)
                    setActiveMode('info')
                    setRegisterModalIsOpen(false)
                }}>
                    <TaskModal
                        projeto={projeto}
                        onSubmit={handleRegister}
                        onCancel={() => {
                            setActiveMode('info')
                            setRegisterModalIsOpen(false)
                        }}
                    />
                </div>
            )}

            <ModalWarning isOpen={modalIsOpen} titulo={title} subtitulo={subtitle} onCancel={() => {
                setModalIsOpen(false)
                navigate('/projects');
            }} />

        </>
    )
}