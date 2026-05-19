import { useRef, useState } from 'react';
import { Input } from './Input';
import { Button } from './Button';
import { X, Image as ImageIcon } from 'lucide-react';
import './css/BudgetModal.css';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  onDelete?: (id: number) => void;
  budgetParaEditar?: any | null; // Depois tipamos isso com a interface correta
}

export function BudgetModal({ isOpen, onClose, onSave, onDelete, budgetParaEditar }: BudgetModalProps) {
  const isEditing = !!budgetParaEditar;
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Aqui depois vamos capturar os dados do formulário e mandar pro pai
    onSave({ foo: 'bar' }); 
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card budget-modal" onClick={e => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}><X size={20} /></button>
        
        <h2 className="modal-heading" style={{ marginBottom: '24px', fontSize: '1.3rem' }}>
          {isEditing ? 'Editar orçamento' : 'Cadastrar orçamento'}
        </h2>

        <form className="modal-form" onSubmit={handleSubmit}>
          
          <div className="form-row">
            <Input
              label="FORNECEDOR"
              id="fornecedor"
              type="text"
              placeholder="Ex: Marmoraria do seu João"
              defaultValue={budgetParaEditar?.fornecedor ?? ''}
              required
            />
            <Input
              label="VALOR DO ORÇAMENTO"
              id="valor"
              type="text"
              placeholder="R$ 0,00"
              defaultValue={budgetParaEditar?.valor ?? ''}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="detalhes">DETALHES</label>
            <textarea
              id="detalhes"
              className="form-textarea"
              placeholder="Adicione detalhes específicos sobre materiais, fornecedores ou prazos críticos..."
              defaultValue={budgetParaEditar?.detalhes ?? ''}
              rows={3}
            />
          </div>

          <div className="form-group">
            <label className="form-label">DOCUMENTO DE ORÇAMENTO</label>
            <div className="dropzone" onClick={() => fileRef.current?.click()}>
              {fileName ? (
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>✓ {fileName}</span>
              ) : isEditing && budgetParaEditar?.documento ? (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{color: '#333'}}>{budgetParaEditar.documento} ↘</span>
                  <span style={{color: '#D32F2F', cursor: 'pointer'}}>× DELETAR ATUAL E ADICIONAR UM NOVO DOCUMENTO</span>
                </span>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <ImageIcon size={28} color="#2F5597" opacity={0.6} />
                  <span>Arraste e solte a imagem do projeto aqui</span>
                  <span className="dropzone-link">OU CLIQUE PARA SELECIONAR</span>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,image/*"
                style={{ display: 'none' }}
                onChange={e => setFileName(e.target.files?.[0]?.name ?? null)}
              />
            </div>
          </div>

          <div className="button-group" style={{ marginTop: '32px', justifyContent: 'flex-end' }}>
            <Button type="button" className="btn-cancel" onClick={onClose}>
              CANCELAR
            </Button>

            {isEditing && (
              <Button 
                type="button" 
                style={{ backgroundColor: '#BA1A1A', color: '#FFF' }} // Botão vermelho
                onClick={() => onDelete && onDelete(budgetParaEditar.id)}
              >
                DELETAR ORÇAMENTO
              </Button>
            )}

            <Button type="submit" className="btn-save">
              {isEditing ? 'EDITAR ORÇAMENTO' : 'CADASTRAR ORÇAMENTO'}
            </Button>
          </div>

        </form>
      </div>
    </div>
  );
}