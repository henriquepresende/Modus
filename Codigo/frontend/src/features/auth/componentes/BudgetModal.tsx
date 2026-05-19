import { useEffect, useRef, useState } from 'react';
import { Input } from './Input';
import { Button } from './Button';
import { X, Image as ImageIcon } from 'lucide-react';
import './css/BudgetModal.css';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: FormData) => void;
  onDelete?: (id: number) => void;
  budgetParaEditar?: any | null; 
}

export function BudgetModal({ isOpen, onClose, onSave, onDelete, budgetParaEditar }: BudgetModalProps) {
  const isEditing = !!budgetParaEditar;
  const fileRef = useRef<HTMLInputElement>(null);
  
  // Estados dos campos
  const [supplier, setSupplier] = useState('');
  const [valueStr, setValueStr] = useState('');
  const [description, setDescription] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);

  // Preenche os campos se for edição
  useEffect(() => {
    if (isOpen) {
      if (budgetParaEditar) {
        setSupplier(budgetParaEditar.supplier ?? '');
        setDescription(budgetParaEditar.description ?? '');
        // Formata o valor numérico (ex: 2154.67) para string "2154,67" (para exibição inicial limpa)
        setValueStr(budgetParaEditar.value ? budgetParaEditar.value.replace('.', ',') : '');
      } else {
        setSupplier('');
        setValueStr('');
        setDescription('');
      }
      setFileName(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  }, [isOpen, budgetParaEditar]);

  if (!isOpen) return null;

  // Lógica simples para permitir números e vírgula/ponto
  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/[^0-9.,]/g, '');
    setValueStr(val);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const fd = new FormData();
    fd.append('supplier', supplier);
    fd.append('description', description);
    
    // Converte a string "2154,67" para numérico "2154.67" pro Laravel aceitar
    const numericValue = valueStr.replace(',', '.');
    fd.append('value', numericValue);

    const file = fileRef.current?.files?.[0];
    if (file) {
        fd.append('file', file);
    }

    onSave(fd); 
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
              id="supplier"
              type="text"
              placeholder="Ex: Marmoraria do seu João"
              value={supplier}
              onChange={e => setSupplier(e.target.value)}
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
                  <span style={{color: '#333'}}>Documento salvo ↘</span>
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
                style={{ backgroundColor: '#BA1A1A', color: '#FFF' }}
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