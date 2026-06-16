import './ModalWarning.css'
import { Button } from '../Button/Button';
import { Info } from 'lucide-react'

export function ModalWarning({ titulo, subtitulo, isOpen, onCancel }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="card-warning">
                <div className="warning-header">
                    <div className="icon-circle">
                        <Info size={32} />
                    </div>
                </div>
                
                <div className="warning-body">
                    <h2>{titulo}</h2>
                    <h3>{subtitulo}</h3>
                </div>

                <div className="warning-footer">
                     <Button className="btn-save" onClick={onCancel}>
                        OK
                    </Button>
                </div>
            </div>
        </div>
    )
}