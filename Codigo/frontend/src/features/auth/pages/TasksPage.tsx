import '../styles/TasksPage.css';
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { GraphGantt } from "../componentes/GraphGantt"; //grafico
import { useEffect, useState } from 'react';
import { AsideTasks } from '../componentes/AsideTasks'; //barra da direita
import { fetchProjeto, editarTarefa, cadastrarTarefa } from '../../services/tasksService';
import type { IProject, ITask } from '../../services/interfacesTasks'; //cliente de requisição
import { TaskModal } from '../componentes/TaskModal'; //editar e cadastrar
import { useNavigate, useParams } from 'react-router-dom';
import { ModalWarning } from '../componentes/ModalWarning';

export function Tasks() {

    const { id } = useParams()
    const navigate = useNavigate()

    const [etapasColapsadas, setEtapasColapsadas] = useState<Set<number>>(new Set()); //implementando
    const [asideTaskIsOpen, setAsideTaskIsOpen] = useState(false);
    const [editModalIsOpen, setEditModalIsOpen] = useState(false);
    const [registerModalIsOpen, setRegisterModalIsOpen] = useState(false);
    const [projeto, setProjeto] = useState<IProject | null>(null);
    const [taskSelecionada, setTaskSelecionada] = useState<ITask | null>(null);
    const [taskParaEditar, setTaskParaEditar] = useState<ITask | null>(null);
    const [modalIsOpen, setModalIsOpen] = useState(false)
    const [subtitle, setSubtitle] = useState('')
    const [title, setTitle] = useState('')
    const [loading, setLoading] = useState(true);

    // Simula a requisição ao backend
    useEffect(() => {
        fetchProjeto(id)
            .then(data => { setProjeto(data) })
            .catch(err => {
                setTitle(err.name)
                setSubtitle(err.message)
                setModalIsOpen(true)
            })
            .finally(() => setLoading(false));
    }, []);

    function buscarTask(id: string): ITask | undefined {
        return projeto?.etapas
            .flatMap(e => e.tarefas)
            .find(t => Number(t.id) === Number(id));
    }

    function toggleEtapa(etapaId: number) {
        setEtapasColapsadas(prev => {
            const novo = new Set(prev);
            novo.has(etapaId) ? novo.delete(etapaId) : novo.add(etapaId);
            return novo;
        });
    }

    // Atualiza a task no estado local
    function atualizarTaskLocal(tarefaAtualizada: ITask) {
        setProjeto(prev => {
            if (!prev) return prev;
            return {
                ...prev,
                etapas: prev.etapas.map(etapa => ({
                    ...etapa,
                    tarefas: etapa.tarefas.map(t =>
                        t.id === tarefaAtualizada.id ? tarefaAtualizada : t
                    ),
                })),
            };
        });
    }

    async function handleDateChange(ganttTask: any, start: Date, end: Date) {
        try {
            const tarefaAtualizada = await editarTarefa(ganttTask.id, { start, end });
            atualizarTaskLocal(tarefaAtualizada);
        } catch (err) {
            console.error('Erro ao atualizar datas:', err); //trocar pelo modal certo
        }
    }

    function retornarStatus(status: string): string {
        switch (status) {
            case "em_andamento":
                return "Em andamento"
                break
            case "concluido":
                return "Concluído"
                break
            case "cancelado":
                return "Cancelado"
                break;
            case "atrasado":
                return "Atrasado"
                break;
            default:
                return ""
        }
    }

    const tasksVisiveis = projeto?.etapas
        .filter(etapa => !etapasColapsadas.has(etapa.id))
        .flatMap(etapa =>
            etapa.tarefas.map(t => ({
                id: t.id,
                name: t.name,
                start: t.start,
                end: t.end,
                status: t.status,
                important: t.important,
                type: t.type,
                dependencies: t.dependencies ?? [],
                responsible: t.responsaveis ?? [],
                progress: 0,
                color: t.type?.[0]?.cor,
            }))
        ) ?? [];

    async function handleEdit(formData: any) {
        console.log(formData)
        /*
        try {
            const tarefaAtualizada = await editarTarefa(taskParaEditar!.id, {
                name: formData.name,
                start: new Date(formData.start),
                end: new Date(formData.end),
                status: formData.status,
                important: formData.importante === 'on',
                dependencies: formData.dependencies,
            });

            setProjeto(prev => {
                if (!prev) return prev;
                return {
                    ...prev,
                    etapas: prev.etapas.map(etapa => ({
                        ...etapa,
                        tarefas: etapa.tarefas.map(t =>
                            t.id === tarefaAtualizada.id ? tarefaAtualizada : t
                        ),
                    })),
                };
            });

            setEditModalIsOpen(false);
            setTaskParaEditar(null);
        } catch (err) {
            console.error('Erro ao editar:', err);
        }
        */
    }

    async function handleRegister(formData: any) {7
        console.log(formData)
        /*
        try {
            const novaTarefa = await cadastrarTarefa(formData.etapa, {
                name: formData.name,
                start: new Date(formData.start),
                end: new Date(formData.end),
                status: formData.status,
                important: formData.importante === 'on',
                dependencies: formData.dependencies,
                type: [],
            });

            setProjeto(prev => {
                if (!prev) return prev;
                return {
                    ...prev,
                    etapas: prev.etapas.map(etapa =>
                        etapa.id === formData.etapa
                            ? { ...etapa, tarefas: [...etapa.tarefas, novaTarefa] }
                            : etapa
                    ),
                };
            });

            setRegisterModalIsOpen(false);
        } catch (err) {
            console.error('Erro ao cadastrar:', err);
        }
        */
    }

    if (loading) return <p>Carregando...</p>;

    return (
        <div className="app-container">
            <Sidebar />
            <div className="main-content">
                <Header />
                <main className='content-wrapper'>
                    <div className='titulo-projeto'>
                        <h2>Projeto {projeto?.nome}</h2>
                    </div>
                    <nav className='nav-graph'>
                        <h4 className='selected'>Cronograma do projeto</h4>
                        {/*adicionar depois um Link para a pagina de indicador*/}
                        <h4 className='not-selected'>Indicadores do projeto</h4>
                    </nav>
                    <div className='container-graph'>

                        <aside className="aside-graph-left">
                            <div className="aside-header-spacer" />

                            {projeto?.etapas.map(etapa => {
                                const colapsada = etapasColapsadas.has(etapa.id);
                                return (
                                    <div key={etapa.id} className="etapa-group">

                                        <button
                                            className={`etapa-header ${!colapsada ? 'aberta' : ''}`}
                                            onClick={() => toggleEtapa(etapa.id)}
                                        >
                                            <span className="chevron">›</span>
                                            {etapa.nome}
                                        </button>

                                        {!colapsada && etapa.tarefas.map(tarefa => (
                                            <div key={tarefa.id} className="tarefa-item">
                                                <div
                                                    className="tarefa-bolinha"
                                                    style={{ backgroundColor: tarefa.type?.[0]?.cor ?? '#ccc' }}
                                                />
                                                <span>{tarefa.name}</span>
                                            </div>
                                        ))}

                                    </div>
                                );
                            })}
                        </aside>
                        <GraphGantt
                            tasks={tasksVisiveis}
                            click={(task: ITask) => {
                                const taskCompleta = projeto?.etapas
                                    ?.flatMap(e => e.tarefas)
                                    .find(t => Number(t.id) === Number(task.id));

                                setTaskSelecionada(taskCompleta ?? null);
                                setAsideTaskIsOpen(true)
                            }
                            }

                            contextMenu={(task: ITask) => {
                                const taskCompleta = projeto?.etapas
                                    ?.flatMap(e => e.tarefas)
                                    .find(t => Number(t.id) === Number(task.id));

                                setTaskParaEditar(taskCompleta);
                                setEditModalIsOpen(true);
                            }}

                            onDateChange={handleDateChange}
                        />

                        {/* INFO BASICA
                            * STATUS: 
                            * DATA DE ENTREGA:
                            * ARQUITETOS RESPONSÁVEIS
                            * DEPENDENCIAS
                            * BOTAO DE VISUALIZAR ORÇAMENTOS
                            */}

                        {/* ORÇAMENTOS
                            * DIV ORÇAMENTO 
                            * BOTAO ADICIONAR ORÇAMENTO
                            */}
                        <AsideTasks
                            nomeTask={taskSelecionada?.name ?? ''}
                            isOpen={asideTaskIsOpen}
                            onCancel={() => {
                                setAsideTaskIsOpen(false);
                                setTaskSelecionada(null);
                            }}
                            //GERAR INFO BASICA E ORCAMENTOS DINAMICAMENTE
                            infoBasica={
                                <>
                                    {/* STATUS */}
                                    <div className="modal-card">
                                        <p className="modal-card-inner">Status Geral</p>
                                        <p className="modal-card-inner">{retornarStatus(taskSelecionada?.status)}</p>
                                    </div>

                                    {/* DATA DE ENTREGA */}
                                    <div className="modal-card">
                                        <p className="modal-card-inner">Entrega</p>
                                        <p className="modal-card-inner">
                                            {taskSelecionada?.end?.toLocaleDateString('pt-BR')}
                                        </p>
                                    </div>
                                </>
                            }
                            orcamentos={
                                <>
                                    <div className='modal-card'>
                                        ORÇAMENTO 1
                                    </div>
                                    <div className='modal-card'>
                                        ORÇAMENTO 1
                                    </div>

                                </>
                            }
                        />
                    </div>
                    <section className='notification-section'>
                        <h3>Próximos Alertas e Notificações</h3>
                        {/*AVISOS ESTATICOS*/}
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
                </main>
            </div>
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
                    />
                </div>
            )}

            {/*MODAL REGISTRO*/}
            {registerModalIsOpen && (
                <div className="modal-overlay" onClick={() => setRegisterModalIsOpen(false)}>
                    <TaskModal
                        projeto={projeto}
                        onSubmit={handleRegister}
                        onCancel={() => setRegisterModalIsOpen(false)}
                    />
                </div>
            )}

            <ModalWarning isOpen={modalIsOpen} titulo={title} subtitulo={subtitle} onCancel={() => {
                navigate('/projects')
                setModalIsOpen(false)
            }} />

        </div>
    )


}
