import './css/Modal.css'
import { Button } from './Button';
import { Ban } from 'lucide-react'

export function ModalWarning({ titulo, subtitulo, isOpen, onCancel }) {

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="card">
                <Button onClick={onCancel}>
                    <Ban size={16} />
                </Button>
                <div>
                    <h2>{titulo}</h2>
                    <h3>{subtitulo}</h3>
                </div>
            </div>
        </div>
    )
}