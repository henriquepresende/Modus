import { useEffect, useState } from 'react';
import { Clock, Banknote, PenLine, AlertCircle, CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '../../../config/api.config';
import './css/NotificationDropdown.css';

interface Task {
  id: number;
  name: string;
}

interface NotificationData {
  id: number;
  title: string;
  message: string;
  type: 'ATRASO' | 'NOVO' | 'PROXIMO' | 'ORCAMENTO'; 
  is_read: boolean;
  created_at: string;
  task?: Task;
}

export function NotificationDropdown() {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [loading, setLoading] = useState(true);

  // Busca as notificações na montagem do componente
  useEffect(() => {
    async function fetchNotifications() {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/notifications`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });
        
        if (response.ok) {
          const data = await response.json();
          setNotifications(data);
        }
      } catch (error) {
        console.error('Erro ao buscar notificações:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchNotifications();
  }, []);

  // Marca uma única notificação como lida
  const handleMarkAsRead = async (id: number, isRead: boolean) => {
    if (isRead) return; 

    try {
        const token = localStorage.getItem('token');
        await fetch(`${API_BASE_URL}/notifications/${id}/read`, {
            method: 'PATCH', 
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
            }
        });
        
        setNotifications(prev => 
            prev.map(n => n.id === id ? { ...n, is_read: true } : n)
        );
    } catch (error) {
         console.error('Erro ao marcar como lida:', error);
    }
  };

  // Nova função: Marca todas como lidas aproveitando a sua rota do Laravel
  const handleMarkAllAsRead = async () => {
    try {
        const token = localStorage.getItem('token');
        await fetch(`${API_BASE_URL}/notifications/mark-all-read`, {
            method: 'PATCH', 
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
            }
        });
        
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (error) {
         console.error('Erro ao marcar todas como lidas:', error);
    }
  };

  const getIconAndStyle = (type: string) => {
    switch (type) {
      case 'ATRASO':
        return { icon: <Clock size={20} />, className: 'danger-icon' };
      case 'ORCAMENTO':
        return { icon: <Banknote size={20} />, className: 'primary-icon' };
      case 'NOVO':
      case 'PROXIMO':
        return { icon: <PenLine size={20} />, className: 'primary-icon' };
      default:
        return { icon: <AlertCircle size={20} />, className: 'primary-icon' };
    }
  };

  const formatTime = (dateString: string) => {
     const date = new Date(dateString);
     return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="notification-dropdown">
      <div className="notif-header">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <h3>Notificações</h3>
            <span className="notif-count">{unreadCount} NÃO LIDAS</span>
        </div>
        {unreadCount > 0 && (
            <button 
                onClick={handleMarkAllAsRead}
                style={{ background: 'none', border: 'none', color: '#2F5597', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: '600' }}
            >
                <CheckCircle2 size={16} />
                Ler todas
            </button>
        )}
      </div>

      <div className="notif-list">
        {loading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#888' }}>Buscando novidades...</div>
        ) : notifications.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#888' }}>Você não tem novas notificações.</div>
        ) : (
            notifications.map((notif) => {
              const { icon, className } = getIconAndStyle(notif.type);
              return (
                <div
                    key={notif.id}
                    className="notif-item"
                    style={{ opacity: notif.is_read ? 0.5 : 1, cursor: 'pointer' }}
                    onClick={() => handleMarkAsRead(notif.id, notif.is_read)}
                >
                  <div className={`notif-icon ${className}`}>
                    {icon}
                  </div>
                  <div className="notif-content">
                    <h4>{notif.title}</h4>
                    <p>{notif.message}</p>
                    {/* Exibe o nome da tarefa se vier populado do Laravel */}
                    {notif.task && <span style={{fontSize: '11px', color: '#666', marginTop: '2px'}}>Tarefa: {notif.task.name}</span>}
                    <span className="notif-time">{formatTime(notif.created_at)}</span>
                  </div>
                </div>
              );
            })
        )}
      </div>
    </div>
  );
}