import './ModalConfirm.css'
import { Button } from "../../components/Button/Button"
import { Check, Ban } from 'lucide-react'

export function ModalConfirm({ titulo, isOpen, onConfirm, onCancel }) {
    
    if (!isOpen) return null;

    return (
        <div className="modal-overlay"> 
            <div className="card">
                <h2>{titulo}</h2>
                <div className="button-group">
                    <Button className="btn-save" onClick={onConfirm}>
                        <Check size={16} />
                        Confirmar
                    </Button>
                    <Button className="btn-cancel" onClick={onCancel}>
                        <Ban size={16} />
                        Cancelar
                    </Button>
                </div>
            </div>
        </div>
    )
}