import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Paperclip } from 'lucide-react';
import axiosIns from '../../services/axios';
import './MailboxPage.css';

interface Client {
    id: number;
    name: string;
    email: string;
}

interface FileEmail {
    id: number;
    name: string;
    path: string;
    mime_type: string;
    size: number;
}

interface Email {
    id: number;
    id_client: number;
    id_architect: number;
    subject: string;
    body: string;
    created_at: string;
    client: Client;
    files: FileEmail[];
}

const getInitials = (name: string) =>
    name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();

const getAvatarColor = (name: string) => {
    const colors = ['#2D3033', '#404A59', '#33373D', '#505050', '#3a3a3a'];
    return colors[name.charCodeAt(0) % colors.length];
};

const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${minutes}`;
};

export function MailboxPage() {
    const [clients, setClients] = useState<Client[]>([]);
    const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
    const [emails, setEmails] = useState<Email[]>([]);
    const [loadingClients, setLoadingClients] = useState(true);
    const [loadingEmails, setLoadingEmails] = useState(false);
    const [expandedEmailId, setExpandedEmailId] = useState<number | null>(null);

    useEffect(() => {
        async function fetchClients() {
            try {
                const res = await axiosIns.get('/clients');
                const list: Client[] = res.data.clients.map((c: any) => ({
                    id: c.id,
                    name: c.name,
                    email: c.email,
                }));
                setClients(list);
                if (list.length > 0) setSelectedClientId(list[0].id);
            } catch (err) {
                console.error('Erro ao buscar clientes:', err);
            } finally {
                setLoadingClients(false);
            }
        }
        fetchClients();
    }, []);

    useEffect(() => {
        if (!selectedClientId) return;

        async function fetchEmails() {
            setLoadingEmails(true);
            try {
                const res = await axiosIns.get('/emails');
                const filtered = res.data.filter(
                    (email: Email) => email.id_client === selectedClientId
                );
                setEmails(filtered.sort((a: Email, b: Email) => 
                    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                ));
            } catch (err) {
                console.error('Erro ao buscar emails:', err);
            } finally {
                setLoadingEmails(false);
            }
        }
        fetchEmails();
    }, [selectedClientId]);

    const selectedClient = clients.find(c => c.id === selectedClientId);

    return (
        <div className="mailbox-page">
            {/* Header */}
            <div className="mailbox-header-section">
                <div className="mailbox-header-content">
                    <h1 className="mailbox-page-title">
                        Histórico de E-mails {selectedClient ? `com ${selectedClient.name}` : ''}
                    </h1>
                    <p className="mailbox-page-subtitle">CLIENTE SELECIONADO</p>

                    {!loadingClients && clients.length > 0 && (
                        <select
                            className="client-selector"
                            value={selectedClientId || ''}
                            onChange={(e) => setSelectedClientId(Number(e.target.value))}
                        >
                            {clients.map(client => (
                                <option key={client.id} value={client.id}>
                                    {client.name}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <Link to="/mailbox/write" state={{ clients, selectedClientId }} className="write-email-btn">
                    <Pencil size={16} />
                    ESCREVER
                </Link>
            </div>

            {/* Emails List */}
            <div className="emails-container">
                {loadingEmails ? (
                    <div className="empty-state">Carregando emails...</div>
                ) : emails.length === 0 ? (
                    <div className="empty-state">Nenhum email encontrado para este cliente.</div>
                ) : (
                    emails.map((email) => (
                        <div
                            key={email.id}
                            className={`email-item ${expandedEmailId === email.id ? 'expanded' : ''}`}
                        >
                            <div className="email-header" onClick={() => setExpandedEmailId(expandedEmailId === email.id ? null : email.id)}>
                                <div className="email-avatar" style={{ background: getAvatarColor(email.client.name) }}>
                                    {getInitials(email.client.name)}
                                </div>

                                <div className="email-info">
                                    <div className="email-meta">
                                        <span className="email-sender-label">ARQ. {email.client.name.toUpperCase()}</span>
                                        <span className="email-date">{formatDate(email.created_at)}</span>
                                    </div>
                                    <h3 className="email-subject">{email.subject}</h3>
                                </div>

                                <button className="email-toggle" aria-label="Expandir/Recolher">
                                    {expandedEmailId === email.id ? '−' : '+'}
                                </button>
                            </div>

                            {expandedEmailId === email.id && (
                                <div className="email-body-section">
                                    <div className="email-body">
                                        {email.body}
                                    </div>

                                    {email.files && email.files.length > 0 && (
                                        <div className="email-attachments">
                                            <div className="attachments-label">ANEXOS ({email.files.length})</div>
                                            <div className="attachments-list">
                                                {email.files.map(file => (
                                                    <div key={file.id} className="attachment-item">
                                                        <Paperclip size={18} className="attachment-icon" />
                                                        <div className="attachment-info">
                                                            <div className="attachment-name">{file.name}</div>
                                                            <div className="attachment-size">{(file.size / 1024 / 1024).toFixed(1)} MB</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="email-footer">
                                        <div className="email-viewers">
                                            <div className="viewer-avatars">
                                                <span className="viewer-avatar">C</span>
                                                <span className="viewer-avatar">MT</span>
                                            </div>
                                            <span className="viewers-text">Visualizado por 2 destinatários</span>
                                        </div>

                                        <div className="email-actions">
                                            <button className="action-btn schedule-btn">📅 AGENDAR REUNIÃO</button>
                                            <button className="action-btn">↩</button>
                                            <button className="action-btn">🖨</button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}