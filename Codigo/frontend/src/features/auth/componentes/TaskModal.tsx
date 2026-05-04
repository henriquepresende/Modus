import './css/TaskModal.css'
import { useState } from 'react';
import { Form } from './Form';
import { Input } from './Input';
import { Button } from './Button';
import type { IProject, ITask, ITypeTask } from '../../services/interfacesTasks';

interface IArquiteto {
  id: string;
  nome: string;
}

const arquitetosMock: IArquiteto[] = [
  { id: '1', nome: 'Rodrigo M.' },
  { id: '2', nome: 'Ana Luiza S.' },
  { id: '3', nome: 'Carlos B.' },
];

export function TaskModal({ onSubmit, onCancel, projeto, taskParaEditar }: {
  onSubmit: (data: any) => void;
  onCancel: () => void;
  projeto: IProject | null;
  taskParaEditar?: ITask | null;
}) {
  const isEditing = !!taskParaEditar;

  const todasTasks = projeto?.etapas
    .flatMap(e => e.tarefas)
    .filter(t => t.id !== taskParaEditar?.id) ?? [];

  const [depsSelecionadas, setDepsSelecionadas] = useState<string[]>(
    taskParaEditar?.dependencies ?? []
  );
  const [respSelecionados, setRespSelecionados] = useState<string[]>([]);

  function toggleDep(id: string) {
    setDepsSelecionadas(prev =>
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
    );
  }

  function toggleResp(id: string) {
    setRespSelecionados(prev =>
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  }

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
        required
        defaultValue={taskParaEditar?.name ?? ''}
      />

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
                .flatMap(e => e.tarefas)
                .flatMap(t => t.type)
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
              defaultChecked={taskParaEditar?.important ?? false}
            />
          </div>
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
                className={`form-chip ${depsSelecionadas.includes(t.id) ? 'active' : ''}`}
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
          {arquitetosMock.map(arq => (
            <button
              key={arq.id}
              type="button"
              className={`form-chip ${respSelecionados.includes(arq.id) ? 'active' : ''}`}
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
        <Button type="button" className="btn-cancel" onClick={onCancel}>
          CANCELAR
        </Button>
        <Button type="submit" className="btn-save">
          {isEditing ? 'SALVAR ALTERAÇÕES' : 'CADASTRAR TAREFA'}
        </Button>
      </div>
    </Form>
  );
}