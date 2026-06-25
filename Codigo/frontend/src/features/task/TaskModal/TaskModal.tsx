import './TaskModal.css'
import { useEffect, useState } from 'react';
import { Form } from '../../../components/Form/Form';
import { Input } from '../../../components/Input/Input';
import { Button } from '../../../components/Button/Button';
import type { IProject, ITask, ITypeTask } from '../../../services/interfacesTasks';
import { TypeTaskModal } from './components/TypeTaskModal/TypeTaskModal';
import { fetchTypesTasks } from '../../../services/tasksService';
import { ModalWarning } from '../../../components/ModalWarning/ModalWarning';

export function TaskModal({ onSubmit, onCancel, onDelete, projeto, taskParaEditar }: {
  onSubmit: (data: any) => void;
  onCancel: () => void;
  onDelete?: () => void;
  projeto: IProject | null;
  taskParaEditar?: ITask | null;
}) {
  const [allTypesTasks, setAllTypesTasks] = useState<ITypeTask[]>([])
  const isEditing = !!taskParaEditar;

  const todasTasks = projeto?.etapas
    ?.flatMap(e => e.tarefas)
    .filter(t => t.id !== taskParaEditar?.id) ?? [];

  const [depsSelecionadas, setDepsSelecionadas] = useState<string[]>(
    taskParaEditar?.dependencies ?? []
  );
  const [respSelecionados, setRespSelecionados] = useState<string[]>([]);
  const [showCreateType, setShowCreateType] = useState(false);
  const [modalIsOpen, setModalIsOpen] = useState(false)
  const [subtitle, setSubtitle] = useState('')
  const [title, setTitle] = useState('')

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (e.target.value === "NEW_TYPE_TRIGGER") {
      setShowCreateType(true);
      // Reseta o select para não ficar travado na opção de trigger
      e.target.value = "";
    }
  };

  function toggleDep(id: number) {
    const idString = String(id)
    setDepsSelecionadas(prev =>
      prev.includes(idString) ? prev.filter(d => d !== idString) : [...prev, idString]
    );
  }

  function toggleResp(id: number) {
    const idString = String(id)
    setRespSelecionados(prev =>
      prev.includes(idString) ? prev.filter(d => d !== idString) : [...prev, idString]
    );
  }

  useEffect(() => {
    fetchTypesTasks().then(setAllTypesTasks).catch(err => {
      setTitle(err.name)
      setSubtitle(err.message)
      setModalIsOpen(true)
    })

  }, []);

  return (
    <Form
      onSubmit={(data) => onSubmit({
        ...data,
        dependencies: depsSelecionadas,
        responsaveis: respSelecionados
      })}
      onClick={(e: React.MouseEvent) => e.stopPropagation()}
    >
      <h3>{isEditing ? 'Editar Tarefa' : 'Cadastrar Tarefa'}</h3>

      <Input
        label="NOME DA TAREFA"
        id="name"
        type="text"
        placeholder="Ex: Medição in Loco"
        defaultValue={taskParaEditar?.name ?? ''}
        required
      />

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="etapa">ETAPA DO PROJETO</label>
          <select id="etapa" name="etapa" className="form-select">
            {(projeto?.etapas || []).map(etapa => (
              <option key={etapa.id} value={etapa.id}>
                {etapa.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group position-relative">
          <label htmlFor="tipo">TIPO DA TAREFA</label>
          <select
            id="tipo"
            name="tipo"
            className="form-select"
            onChange={handleSelectChange}

          >
            <option value="">Selecione um tipo</option>

            {/* Opção Especial sempre presente */}

            {allTypesTasks.map((tipo) => (
              <option key={tipo.id} value={tipo.id}>
                {tipo.nome}
              </option>
            ))}

            <option value="NEW_TYPE_TRIGGER" >
              +Criar novo tipo de tarefa
            </option>
          </select>

          {/* Aba de cadastro renderizada sobre o campo */}
          {showCreateType && (
            <div className="create-type-overlay">
              <TypeTaskModal
                onCancel={() => setShowCreateType(false)}
                onSuccess={() => setShowCreateType(false)}
              />
            </div>
          )}
        </div>
      </div>

      <div className="form-row">
        <Input
          label="DATA DE INÍCIO"
          id="start"
          type="date"
          required
          defaultValue={taskParaEditar?.start?.toISOString().split('T')[0] ?? ''}
        />
        <Input
          label="DATA DE TÉRMINO"
          id="end"
          type="date"
          required
          defaultValue={taskParaEditar?.end?.toISOString().split('T')[0] ?? ''}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="status">STATUS ATUAL</label>
          <select id="status" name="status" className="form-select" defaultValue={taskParaEditar?.status ?? 'Em Progresso'}>
            <option value={'em_andamento'}>Em andamento</option>
            <option value={'concluido'}>Concluído</option>
            <option value={'cancelado'}>Cancelado</option>
            <option value={'atrasado'}>Atrasado</option>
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
              defaultChecked={taskParaEditar?.important ?? false}
            />
          </div>tarefaId
        </div>
      </div>

      <div className="form-group">
        <label>DEPENDÊNCIAS</label>
        <div className="form-chips-wrapper">
          {todasTasks.length === 0
            ? <span className="form-chips-empty">Nenhuma tarefa disponível</span>
            : todasTasks.map(t => (
              <button
                key={t.id}
                type="button"
                className={`form-chip ${depsSelecionadas.includes(String(t.id)) ? 'active' : ''}`}
                onClick={() => toggleDep(t.id)}
              >
                {t.name}
              </button>
            ))
          }
        </div>
      </div>

      <div className="form-group">
        <label>RESPONSÁVEIS</label>
        <div className="form-chips-wrapper">
          {(projeto?.arquitetos || []).map(arq => (
            <button
              key={arq.id}
              type="button"
              className={`form-chip ${respSelecionados.includes(String(arq.id)) ? 'active' : ''}`}
              onClick={() => toggleResp(arq.id)}
            >
              {arq.nome}
            </button>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="notas">NOTAS & OBSERVAÇÕES</label>
        <textarea
          id="notas"
          name="notas"
          className="form-textarea"
          placeholder="Adicione detalhes específicos sobre esta atividade"
        />
      </div>

      <div className="button-group">
        <Button type="submit" className="btn-save">
          {isEditing ? 'SALVAR ALTERAÇÕES' : 'CADASTRAR TAREFA'}
        </Button>
        
        {isEditing && (
          <Button type="button" className="btn-cancel" onClick={onDelete}>
            Deletar
          </Button>
        )}
        
        <Button type="button" className="btn-cancel" onClick={onCancel}>
          CANCELAR
        </Button>
      </div>

      <ModalWarning isOpen={modalIsOpen} titulo={title} subtitulo={subtitle} onCancel={() => {
        setModalIsOpen(false)
      }} />
    </Form>
  );
}