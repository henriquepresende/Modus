import { useEffect, useRef, useState } from 'react';
import { Input } from '../../../components/Input/Input';
import { Button } from '../../../components/Button/Button';
import { X, Image as ImageIcon } from 'lucide-react';
import './BudgetModal.css';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: FormData) => void;
  onDelete?: (id: number) => void;
  onStatusChange?: (budgetId: number, status: string) => void; // ← novo
  budgetParaEditar?: any | null;
}

export function BudgetModal({ isOpen, onClose, onSave, onDelete, onStatusChange, budgetParaEditar }: BudgetModalProps) {
  const isEditing = !!budgetParaEditar;
  const fileRef = useRef<HTMLInputElement>(null);

  const [supplier, setSupplier] = useState('');
  const [valueStr, setValueStr] = useState('');
  const [description, setDescription] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('pendente'); // ← novo

  useEffect(() => {
    if (isOpen) {
      if (budgetParaEditar) {
        setSupplier(budgetParaEditar.supplier ?? '');
        setDescription(budgetParaEditar.description ?? '');
        setValueStr(budgetParaEditar.value ? budgetParaEditar.value.replace('.', ',') : '');
        setStatus(budgetParaEditar.status ?? 'pendente'); // ← carrega status atual
      } else {
        setSupplier('');
        setValueStr('');
        setDescription('');
        setStatus('pendente');
      }
      setFileName(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  }, [isOpen, budgetParaEditar]);

  if (!isOpen) return null;

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9.,]/g, '');
    setValueStr(val);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('supplier', supplier);
    fd.append('description', description);
    fd.append('value', valueStr.replace(',', '.'));
    fd.append('status', status); 
    const file = fileRef.current?.files?.[0];
    if (file) fd.append('file', file);
    onSave(fd);
  };

  const handleDelete = () => {
    if (onDelete && budgetParaEditar?.id != null) {
      onDelete(budgetParaEditar.id);
    }
  };

  // Alterna o status e já dispara o PUT imediatamente
  const handleStatusChange = (novoStatus: string) => {
    const statusFinal = status === novoStatus ? 'pendente' : novoStatus; // toggle: clicou no mesmo → volta pra pendente
    setStatus(statusFinal);
    if (isEditing && onStatusChange && budgetParaEditar?.id != null) {
      onStatusChange(budgetParaEditar.id, statusFinal);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card budget-modal" onClick={e => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        <h2 className="modal-heading" style={{ marginBottom: '24px', fontSize: '1.3rem' }}>
          {isEditing ? 'Editar orçamento' : 'Cadastrar orçamento'}
        </h2>

        {/* Só mostra os checkboxes de status na edição */}
        {isEditing && (
          <div className='checkbox-group'>
            <label className="check-button">
              <input
                type="checkbox"
                checked={status === 'aprovado'}
                onChange={() => handleStatusChange('aprovado')}
              />
              <span>Aprovado</span>
            </label>

            <label className="check-button">
              <input
                type="checkbox"
                checked={status === 'recusado'}
                onChange={() => handleStatusChange('recusado')}
              />
              <span>Recusado</span>
            </label>
          </div>
        )}

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <Input
              label="FORNECEDOR"
              id="supplier"
              type="text"
              placeholder="Ex: Marmoraria do seu João"
              value={supplier}
              onChange={(e: React.ChangeEvent<HTMLInputElement>)  => setSupplier(e.target.value)}
              required
            />
            <Input
              label="VALOR DO ORÇAMENTO (R$)"
              id="value"
              type="text"
              placeholder="0,00"
              value={valueStr}
              onChange={handleValueChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">DETALHES</label>
            <textarea
              id="description"
              className="form-textarea"
              placeholder="Adicione detalhes específicos sobre materiais, fornecedores ou prazos críticos..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="form-group">
            <label className="form-label">DOCUMENTO DE ORÇAMENTO</label>
            <div className="dropzone" onClick={() => fileRef.current?.click()}>
              {fileName ? (
                <span style={{ color: 'var(--accent)', fontWeight: 600 }}>✓ {fileName}</span>
              ) : isEditing && budgetParaEditar?.file_path ? (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ color: '#333' }}>Documento salvo ↘</span>
                  <span style={{ color: '#D32F2F', cursor: 'pointer' }}>
                    × DELETAR ATUAL E ADICIONAR UM NOVO DOCUMENTO
                  </span>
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

            {isEditing && onDelete && (
              <Button type="button" className="btn-delete" onClick={handleDelete}>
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