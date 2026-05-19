import { useState } from 'react';
import { Calendar, ArrowLeft, Printer, Download } from 'lucide-react';
import axiosIns from '../../services/axios';
import '../styles/EmailThread.css';

interface FileEmail {
    id: number;
    name: string;
    mime_type: string;
    size: number;
}

interface Client {
    id: number;
    name: string;
    email: string;
}

interface EmailData {
    id: number;
    subject: string;
    body: string;
    created_at: string;
    client: Client;
    files: FileEmail[];
}

interface Props {
    email: EmailData;
}

const getInitials = (name: string) => {
    if (!name) return '??';
    return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
};

const getAvatarColor = (name: string) => {
    if (!name) return '#E8EDF5';
    const colors = ['#E8EDF5', '#F5E8ED', '#E8F5F0', '#FCF3E1', '#F0E8F5'];
    return colors[name.charCodeAt(0) % colors.length];
};

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
};

export function EmailThread({ email }: Props) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [downloading, setDownloading] = useState<number | null>(null);

    const clientName = email.client?.name ?? 'Cliente';

    async function handleDownload(file: FileEmail) {
        try {
            setDownloading(file.id);
            const res = await axiosIns.get(`/emails/attachments/${file.id}`, {
                responseType: 'blob',
            });

            const url = window.URL.createObjectURL(new Blob([res.data], { type: file.mime_type }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', file.name);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Erro ao baixar anexo:', err);
        } finally {
            setDownloading(null);
        }
    }

    return (
        <div className="email-thread">
            <div
                className="email-header"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="email-sender-info">
                    <div
                        className="email-avatar"
                        style={{ backgroundColor: getAvatarColor(clientName) }}
                    >
                        {getInitials(clientName)}
                    </div>
                    <div className="email-details">
                        <div className="email-sender-label">
                            PARA: {clientName.toUpperCase()}
                        </div>
                        <div className="email-subject">{email.subject}</div>
                    </div>
                </div>
                <div className="email-meta">
                    <div className="email-date">{formatDate(email.created_at)}</div>
                    <button
                        className={`expand-btn ${isExpanded ? 'expanded' : ''}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsExpanded(!isExpanded);
                        }}
                    >
                        ▼
                    </button>
                </div>
            </div>

            {isExpanded && (
                <div className="email-content">
                    <div className="email-body">
                        <p className="body-text" style={{ whiteSpace: 'pre-line' }}>
                            {email.body}
                        </p>
                    </div>

                    {email.files && email.files.length > 0 && (
                        <div className="attachments">
                            <p className="attachments-label">ANEXOS ({email.files.length})</p>
                            <div className="attachments-list">
                                {email.files.map((file) => (
                                    <div key={file.id} className="attachment-item">
                                        <span className="attachment-icon">📄</span>
                                        <span className="attachment-name">{file.name}</span>
                                        <span className="attachment-size">{formatSize(file.size)}</span>
                                        <button
                                            className="action-btn-icon"
                                            title="Baixar anexo"
                                            disabled={downloading === file.id}
                                            onClick={() => handleDownload(file)}
                                        >
                                            <Download size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="viewed-info">
                        <div className="viewed-left">
                            <div className="viewed-avatars">
                                <div
                                    className="small-avatar"
                                    style={{ backgroundColor: getAvatarColor(clientName) }}
                                    title={clientName}
                                >
                                    {getInitials(clientName)}
                                </div>
                            </div>
                            <span className="viewed-text">
                                Enviado para {email.client?.email}
                            </span>
                        </div>
                        <div className="email-actions">
                            <button className="action-btn-icon" title="Voltar">
                                <ArrowLeft size={16} />
                            </button>
                            <button className="action-btn-icon" title="Imprimir">
                                <Printer size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}