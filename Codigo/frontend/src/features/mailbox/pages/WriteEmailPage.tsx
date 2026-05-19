import { useMemo, useRef, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bold, Italic, List, Link2, Paperclip, Image, Trash2, SendHorizonal, Plus, X } from 'lucide-react';
import { Sidebar } from '../../auth/pages/Sidebar';
import { Header } from '../../auth/pages/Header';
import axiosIns from '../../services/axios';
import '../styles/WriteEmail.css';

interface Client {
    id: number;
    name: string;
    email: string;
}

type AttachmentItem = {
    id: string;
    file: File;
    name: string;
    sizeLabel: string;
    kind: 'file' | 'image';
};

function formatFileSize(sizeInBytes: number) {
    if (sizeInBytes < 1024) return `${sizeInBytes} B`;
    const sizeInKb = sizeInBytes / 1024;
    if (sizeInKb < 1024) return `${sizeInKb.toFixed(1)} KB`;
    return `${(sizeInKb / 1024).toFixed(1)} MB`;
}

function wrapSelection(
    value: string,
    start: number,
    end: number,
    wrapper: string,
    fallbackText: string
) {
    const selectedText = value.slice(start, end);
    const textToWrap = selectedText || fallbackText;
    const nextValue = `${value.slice(0, start)}${wrapper}${textToWrap}${wrapper}${value.slice(end)}`;
    return {
        value: nextValue,
        cursor: start + wrapper.length + textToWrap.length + wrapper.length,
    };
}

export function WriteEmailPage() {
    const location = useLocation();
    const navigate = useNavigate();

    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const imageInputRef = useRef<HTMLInputElement | null>(null);

    const [clients, setClients] = useState<Client[]>(location.state?.clients ?? []);
    const [selectedClientId, setSelectedClientId] = useState<number | null>(
        location.state?.selectedClientId ?? null
    );
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');

    // Busca clientes caso não vieram via state
    useEffect(() => {
        if (clients.length > 0) return;

        axiosIns.get('/clients')
            .then(res => {
                const list: Client[] = res.data.clients.map((c: any) => ({
                    id: c.id,
                    name: c.name,
                    email: c.email,
                }));
                setClients(list);
                if (list.length > 0) setSelectedClientId(list[0].id);
            })
            .catch(err => console.error('Erro ao buscar clientes:', err));
    }, []);

    const attachmentCountLabel = useMemo(() => {
        if (attachments.length === 0) return 'Nenhum anexo adicionado';
        return `${attachments.length} anexo${attachments.length > 1 ? 's' : ''}`;
    }, [attachments.length]);

    function updateMessageWithSelection(
        transform: (value: string, start: number, end: number) => { value: string; cursor: number }
    ) {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart ?? message.length;
        const end = textarea.selectionEnd ?? message.length;
        const result = transform(message, start, end);

        setMessage(result.value);

        requestAnimationFrame(() => {
            textarea.focus();
            textarea.setSelectionRange(result.cursor, result.cursor);
        });
    }

    function applyLink() {
        const url = window.prompt('Digite o endereço do link:');
        if (!url) return;

        updateMessageWithSelection((value, start, end) => {
            const selectedText = value.slice(start, end) || 'texto do link';
            const nextValue = `${value.slice(0, start)}[${selectedText}](${url})${value.slice(end)}`;
            return { value: nextValue, cursor: start + selectedText.length + url.length + 4 };
        });
    }

    function handleFilesSelected(files: FileList | null, kind: 'file' | 'image') {
        if (!files || files.length === 0) return;

        const nextAttachments = Array.from(files).map(file => ({
            id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
            file,
            name: file.name,
            sizeLabel: formatFileSize(file.size),
            kind,
        }));

        setAttachments(previous => [...previous, ...nextAttachments]);
    }

    function removeAttachment(id: string) {
        setAttachments(previous => previous.filter(item => item.id !== id));
    }

    async function handleSend() {
        setError('');

        if (!selectedClientId) {
            setError('Selecione um cliente.');
            return;
        }
        if (!subject.trim()) {
            setError('O assunto é obrigatório.');
            return;
        }
        if (!message.trim()) {
            setError('A mensagem é obrigatória.');
            return;
        }

        try {
            setSending(true);

            // multipart/form-data para suportar anexos
            const formData = new FormData();
            formData.append('id_client', String(selectedClientId));
            formData.append('subject', subject);
            formData.append('body', message);

            attachments.forEach(({ file }) => {
                formData.append('attachments[]', file);
            });

            await axiosIns.post('/emails', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            navigate('/mailbox');
        } catch (err: any) {
            const msg = err.response?.data?.message ?? 'Erro ao enviar email. Tente novamente.';
            setError(msg);
        } finally {
            setSending(false);
        }
    }

    const selectedClient = clients.find(c => c.id === selectedClientId);

    return (
        <div className="app-container">
            <Sidebar />

            <main className="write-email-main-container">
                <Header />

                <div className="write-email-container">
                    <div className="write-email-card">
                        <h1 className="write-email-title">Escrever um Novo Email</h1>

                        <section className="write-email-panel">

                            {/* Seletor de cliente */}
                            <div className="compose-row compose-to-row">
                                <span className="compose-label">PARA</span>
                                <div className="compose-value-wrap">
                                    <select
                                        className="compose-input compose-to-input"
                                        value={selectedClientId ?? ''}
                                        onChange={(e) => setSelectedClientId(Number(e.target.value))}
                                        aria-label="Cliente destinatário"
                                    >
                                        <option value="" disabled>Selecione um cliente</option>
                                        {clients.map(c => (
                                            <option key={c.id} value={c.id}>
                                                {c.name} — {c.email}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Assunto */}
                            <div className="compose-row compose-subject-row">
                                <span className="compose-label">ASSUNTO</span>
                                <input
                                    className="compose-input compose-subject-input"
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="Ex.: Revisão de planta da Residência Skyline"
                                    aria-label="Assunto"
                                />
                            </div>

                            {/* Corpo */}
                            <div className="compose-body">
                                <textarea
                                    ref={textareaRef}
                                    className="compose-textarea"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Escreva sua mensagem aqui..."
                                    aria-label="Mensagem"
                                />
                            </div>

                            {/* Anexos */}
                            <div className="compose-attachments-row">
                                <div className="compose-attachments-summary">{attachmentCountLabel}</div>

                                {attachments.map((attachment) => (
                                    <div key={attachment.id} className="compose-attachment-pill">
                                        <span className="compose-attachment-icon">
                                            {attachment.kind === 'image' ? '🖼' : '📄'}
                                        </span>
                                        <span className="compose-attachment-name">{attachment.name}</span>
                                        <span className="compose-attachment-size">{attachment.sizeLabel}</span>
                                        <button
                                            type="button"
                                            className="compose-pill-close"
                                            aria-label={`Remover ${attachment.name}`}
                                            onClick={() => removeAttachment(attachment.id)}
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}

                                <button
                                    type="button"
                                    className="compose-add-attachment"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <Plus size={14} />
                                    ANEXAR
                                </button>

                                <input
                                    ref={fileInputRef}
                                    className="compose-hidden-input"
                                    type="file"
                                    multiple
                                    onChange={(e) => handleFilesSelected(e.target.files, 'file')}
                                />
                                <input
                                    ref={imageInputRef}
                                    className="compose-hidden-input"
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={(e) => handleFilesSelected(e.target.files, 'image')}
                                />
                            </div>

                            {/* Erro */}
                            {error && (
                                <p style={{ color: '#DC2626', fontSize: '13px', padding: '0 0 8px 0' }}>
                                    {error}
                                </p>
                            )}

                            {/* Toolbar */}
                            <div className="compose-toolbar">
                                <div className="compose-toolbar-group">
                                    <button
                                        type="button"
                                        className="compose-icon-btn"
                                        aria-label="Negrito"
                                        onClick={() => updateMessageWithSelection((v, s, e) =>
                                            wrapSelection(v, s, e, '**', 'negrito')
                                        )}
                                    >
                                        <Bold size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        className="compose-icon-btn"
                                        aria-label="Itálico"
                                        onClick={() => updateMessageWithSelection((v, s, e) =>
                                            wrapSelection(v, s, e, '_', 'itálico')
                                        )}
                                    >
                                        <Italic size={16} />
                                    </button>
                                    <button type="button" className="compose-icon-btn" aria-label="Lista"
                                        onClick={() => updateMessageWithSelection((v, s, e) => {
                                            const next = `${v.slice(0, s)}\n- item\n${v.slice(e)}`;
                                            return { value: next, cursor: s + 3 };
                                        })}
                                    >
                                        <List size={16} />
                                    </button>
                                    <button type="button" className="compose-icon-btn" aria-label="Link" onClick={applyLink}>
                                        <Link2 size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        className="compose-icon-btn"
                                        aria-label="Anexar arquivo"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <Paperclip size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        className="compose-icon-btn"
                                        aria-label="Anexar imagem"
                                        onClick={() => imageInputRef.current?.click()}
                                    >
                                        <Image size={16} />
                                    </button>
                                </div>

                                <div className="compose-toolbar-actions">
                                    <Link to="/mailbox" className="compose-discard-btn">
                                        <Trash2 size={16} />
                                        DESCARTAR
                                    </Link>

                                    <button
                                        type="button"
                                        className="compose-send-btn"
                                        onClick={handleSend}
                                        disabled={sending}
                                    >
                                        {sending ? 'ENVIANDO...' : 'ENVIAR'}
                                        <SendHorizonal size={16} />
                                    </button>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}