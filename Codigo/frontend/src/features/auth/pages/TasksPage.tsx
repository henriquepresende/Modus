import '../styles/TasksPage.css';
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { GraphGantt } from "../componentes/GraphGantt";
import { useEffect, useState } from 'react';
import { AsideTasks } from '../componentes/AsideTasks';
import { Button } from '../componentes/Button';
import { Form } from '../componentes/Form'
import { Input } from '../componentes/Input'
import { fetchProjeto } from '../../services/tasksService';
import type { IProject, ITask, ITypeTask } from '../../services/interfacesTasks';

function handleEdit(data: ITask) {
    console.log(data);

}

function handleRegister(data:ITask) {
    console.log(data)

}

export function Tasks() {

    const [asideTaskIsOpen, setAsideTaskIsOpen] = useState(false);
    const [editModalIsOpen, setEditModalIsOpen] = useState(false);
    const [RegisterModalIsOpen, setRegisterModalIsOpen] = useState(false);
    const [projeto, setProjeto] = useState<IProject | null>(null);
    const [taskSelecionada, setTaskSelecionada] = useState<ITask | null>(null);
    const [taskParaEditar, setTaskParaEditar] = useState<ITask | null>(null);

    const [loading, setLoading] = useState(true);

    // Simula a requisição ao backend
    useEffect(() => {
        fetchProjeto('1')
            .then(data => setProjeto(data))
            .finally(() => setLoading(false));
    }, []);

    const tasks = projeto?.etapas.flatMap(etapa =>
        etapa.tarefas.map(t => ({
            id: t.id,
            name: t.name,
            start: t.start,
            end: t.end,
            status: t.status,
            important: t.important,
            type: t.type,
            dependencies: t.dependencies ?? [],
        }))
    ) ?? [];

    function RenderModal(onSubmit, onCancel, titulo) {

        return (
            <Form
                onSubmit={onSubmit}
                onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
                <h3>{titulo}</h3>

                {/* Nome da tarefa */}
                <Input
                    label={'Nome da tarefa'}
                    id="name"
                    type="text"
                    placeholder="Ex: Detalhamento de Marcenaria - Cozinha"
                    required
                />

                {/* Etapa + Tipo */}
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="etapa">ETAPA DO PROJETO</label>
                        <select id="etapa" name="etapa" className="form-select">
                            {projeto?.etapas.map(etapa => (
                                <option key={etapa.id} value={etapa.id}>
                                    {etapa.nome}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="tipo">TIPO DA TAREFA</label>
                        <select id="tipo" name="tipo" className="form-select">
                            {Object.values(
                                projeto?.etapas
                                    .flatMap(etapa => etapa.tarefas)
                                    .flatMap(tarefa => tarefa.type)
                                    .reduce((acc, tipo) => {
                                        acc[tipo.id] = tipo;
                                        return acc;
                                    }, {} as Record<string, ITypeTask>) ?? {}
                            ).map((tipo) => (
                                <option key={(tipo as ITypeTask).id} value={(tipo as ITypeTask).id}>
                                    {(tipo as ITypeTask).nome}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Datas */}
                <div className="form-row">
                    <Input
                        label="DATA DE INÍCIO"
                        id="start"
                        type="date"
                        required
                    />
                    <Input
                        label="DATA DE TÉRMINO"
                        id="end"
                        type="date"
                        required
                    />
                </div>

                {/* Status + Importante */}
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="status">STATUS ATUAL</label>
                        <select id="status" name="status" className="form-select">
                            <option>Em Progresso</option>
                            <option>Concluído</option>
                            <option>Aguardando</option>
                            <option>Atrasado</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>IMPORTANTE?</label>
                        <div className="toggle-wrapper">
                            <input
                                className="toggle-input"
                                type="checkbox"
                                id="importante"
                                name="importante"
                            />
                        </div>
                    </div>
                </div>

                {/* Notas */}
                <div className="form-group">
                    <label htmlFor="notas">NOTAS & OBSERVAÇÕES</label>
                    <textarea
                        id="notas"
                        name="notas"
                        className="form-textarea"
                        placeholder="Adicione detalhes específicos sobre esta atividade"
                    />
                </div>

                {/* Botões */}
                <div className="button-group">
                    <Button type="submit" className="btn-save">
                        CADASTRAR TAREFA
                    </Button>
                    <Button type="button" className="btn-cancel" onClick={onCancel}>
                        CANCELAR
                    </Button>
                </div>

            </Form>
        )
    }

    if (loading) return <p>Carregando...</p>;

    return (
        <div className="app-container">
            <Sidebar />
            <div className="main-content">
                <Header />
                <main className='content-wrapper'>
                    <nav className='nav-graph'>
                        <h4 className='selected'>Cronograma do projeto</h4>
                        {/*adicionar depois um Link para a pagina de indicador*/}
                        <h4 className='not-selected'>Indicadores do projeto</h4>
                    </nav>
                    <div className='container-graph'>
                        <aside className='aside-graph'>
                            <button onClick={() => setRegisterModalIsOpen(true)}>CADASTRAR</button>
                        </aside>
                        <GraphGantt
                            tasks={tasks}
                            click={(task: ITask) => {
                                const taskCompleta = projeto?.etapas
                                    .flatMap(e => e.tarefas)
                                    .find(t => t.id === task.id);

                                setTaskSelecionada(taskCompleta ?? null);
                                setAsideTaskIsOpen(true)
                            }
                            }

                            contextMenu={(task: ITask) => {
                                const taskCompleta = projeto?.etapas
                                    .flatMap(e => e.tarefas)
                                    .find(t => t.id === task.id);

                                setTaskParaEditar(taskCompleta ?? null);
                                setEditModalIsOpen(true);
                                //console.log(taskCompleta)
                            }}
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
                                        <p className="modal-card-label">Status Geral</p>
                                        <p className="modal-card-value">{taskSelecionada?.status}</p>
                                    </div>

                                    {/* DATA DE ENTREGA */}
                                    <div className="modal-card">
                                        <p className="modal-card-label">Entrega</p>
                                        <p className="modal-card-value">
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
                <div className="modal-overlay" onClick={() => setEditModalIsOpen(false)}>
                    {RenderModal(handleEdit, () => setEditModalIsOpen(false), "Editar Tarefa")}
                </div>
            )}

            {/*MODAL REGISTRO*/}
            {RegisterModalIsOpen && (
                <div className="modal-overlay" onClick={() => setRegisterModalIsOpen(false)}>
                    {RenderModal(handleRegister, () => setRegisterModalIsOpen(false), "Cadastrar Tarefa")}
                </div>
            )}

        </div>
    )


}
