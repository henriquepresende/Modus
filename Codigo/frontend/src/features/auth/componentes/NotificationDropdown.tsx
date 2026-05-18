import { Clock, Banknote, PenLine } from 'lucide-react';
import './css/NotificationDropdown.css';

export function NotificationDropdown() {
  return (
    <div className="notification-dropdown">
      <div className="notif-header">
        <h3>Notificações</h3>
        <span className="notif-count">3 NÃO LIDAS</span>
      </div>

      <div className="notif-list">
        
        {/* Notificação 1 - Atrasada (Vermelha) */}
        <div className="notif-item">
          <div className="notif-icon danger-icon">
            <Clock size={20} />
          </div>
          <div className="notif-content">
            <h4>Tarefa Atrasada: Projeto Lumière</h4>
            <p>O prazo para a modelagem 3D expirou há 2 horas.</p>
            <span className="notif-time">AGORA MESMO</span>
          </div>
        </div>

        {/* Notificação 2 - Orçamento (Azul) */}
        <div className="notif-item">
          <div className="notif-icon primary-icon">
            <Banknote size={20} />
          </div>
          <div className="notif-content">
            <h4>Orçamento Aprovado: Residência JK</h4>
            <p>O cliente aprovou o orçamento da fase estrutural.</p>
            <span className="notif-time">24 MIN ATRÁS</span>
          </div>
        </div>

        {/* Notificação 3 - Revisão (Azul) */}
        <div className="notif-item">
          <div className="notif-icon primary-icon">
            <PenLine size={20} />
          </div>
          <div className="notif-content">
            <h4>Nova Revisão Solicitada</h4>
            <p>Arquiteta Luísa enviou anotações sobre o detalhamento.</p>
            <span className="notif-time">1 HORA ATRÁS</span>
          </div>
        </div>

      </div>
    </div>
  );
}