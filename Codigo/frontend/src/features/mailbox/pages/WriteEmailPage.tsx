import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bold, Italic, List, Link2, Paperclip, Image, Trash2, SendHorizonal, Plus, X } from 'lucide-react';
import { Sidebar } from '../../auth/pages/Sidebar';
import { Header } from '../../auth/pages/Header';
import '../styles/WriteEmail.css';

type AttachmentItem = {
  id: string;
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

function wrapSelection(value: string, start: number, end: number, wrapper: string, fallbackText: string) {
  const selectedText = value.slice(start, end);
  const textToWrap = selectedText || fallbackText;
  const nextValue = `${value.slice(0, start)}${wrapper}${textToWrap}${wrapper}${value.slice(end)}`;

  return {
    value: nextValue,
    cursor: start + wrapper.length + textToWrap.length + wrapper.length,
  };
}

export function WriteEmailPage() {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);

  const attachmentCountLabel = useMemo(() => {
    if (attachments.length === 0) {
      return 'Nenhum anexo adicionado';
    }

    return `${attachments.length} anexo${attachments.length > 1 ? 's' : ''}`;
  }, [attachments.length]);

  function updateMessageWithSelection(transform: (value: string, start: number, end: number) => { value: string; cursor: number }) {
    const textarea = textareaRef.current;

    if (!textarea) {
      return;
    }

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

    if (!url) {
      return;
    }

    updateMessageWithSelection((value, start, end) => {
      const selectedText = value.slice(start, end) || 'texto do link';
      const nextValue = `${value.slice(0, start)}[${selectedText}](${url})${value.slice(end)}`;

      return {
        value: nextValue,
        cursor: start + selectedText.length + url.length + 4,
      };
    });
  }

  function openAttachmentPicker() {
    fileInputRef.current?.click();
  }

  function openImagePicker() {
    imageInputRef.current?.click();
  }

  function handleFilesSelected(files: FileList | null, kind: 'file' | 'image') {
    if (!files || files.length === 0) {
      return;
    }

    const nextAttachments = Array.from(files).map(file => ({
      id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      sizeLabel: formatFileSize(file.size),
      kind,
    }));

    setAttachments(previous => [...previous, ...nextAttachments]);
  }

  function removeAttachment(id: string) {
    setAttachments(previous => previous.filter(item => item.id !== id));
  }

  function handleSend() {
    window.alert('Mensagem pronta para envio.');
  }

  return (
    <div className="app-container">
      <Sidebar />

      <main className="write-email-main-container">
        <Header />

        <div className="write-email-container">
          <div className="write-email-card">
            <h1 className="write-email-title">Escrever um Novo Email</h1>

            <section className="write-email-panel">
              <div className="compose-row compose-to-row">
                <span className="compose-label">REMETENTE</span>
                <div className="compose-value-wrap">
                  <input
                    className="compose-input compose-to-input"
                    type="text"
                    value={recipient}
                    onChange={(event) => setRecipient(event.target.value)}
                    placeholder="email@dominio.com"
                    aria-label="Remetente"
                  />
                  <div className="compose-cc-links">
                    <button type="button" aria-label="Adicionar cópia">cc</button>
                    <button type="button" aria-label="Adicionar cópia oculta">cco</button>
                  </div>
                </div>
              </div>

              <div className="compose-row compose-subject-row">
                <span className="compose-label">ASSUNTO</span>
                <input
                  className="compose-input compose-subject-input"
                  type="text"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="Ex.: Revisão de planta da Residência Skyline"
                  aria-label="Assunto"
                />
              </div>

              <div className="compose-body">
                <textarea
                  ref={textareaRef}
                  className="compose-textarea"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Escreva sua mensagem aqui..."
                  aria-label="Mensagem"
                />
              </div>

              <div className="compose-attachments-row">
                <div className="compose-attachments-summary">{attachmentCountLabel}</div>

                {attachments.map((attachment) => (
                  <div key={attachment.id} className="compose-attachment-pill">
                    <span className="compose-attachment-icon">{attachment.kind === 'image' ? '🖼' : '📄'}</span>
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

                <button type="button" className="compose-add-attachment" onClick={openAttachmentPicker}>
                  <Plus size={14} />
                  ANEXAR
                </button>

                <input
                  ref={fileInputRef}
                  className="compose-hidden-input"
                  type="file"
                  multiple
                  onChange={(event) => handleFilesSelected(event.target.files, 'file')}
                />
                <input
                  ref={imageInputRef}
                  className="compose-hidden-input"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(event) => handleFilesSelected(event.target.files, 'image')}
                />
              </div>

              <div className="compose-toolbar">
                <div className="compose-toolbar-group">
                  <button type="button" className="compose-icon-btn" aria-label="Negrito">
                    <Bold size={16} />
                  </button>
                  <button type="button" className="compose-icon-btn" aria-label="Itálico">
                    <Italic size={16} />
                  </button>
                  <button type="button" className="compose-icon-btn" aria-label="Lista">
                    <List size={16} />
                  </button>
                  <button type="button" className="compose-icon-btn" aria-label="Link" onClick={applyLink}>
                    <Link2 size={16} />
                  </button>
                  <button type="button" className="compose-icon-btn" aria-label="Anexar arquivo" onClick={openAttachmentPicker}>
                    <Paperclip size={16} />
                  </button>
                  <button type="button" className="compose-icon-btn" aria-label="Anexar imagem" onClick={openImagePicker}>
                    <Image size={16} />
                  </button>
                </div>

                <div className="compose-toolbar-actions">
                  <Link to="/mailbox" className="compose-discard-btn">
                    <Trash2 size={16} />
                    DESCARTAR
                  </Link>

                  <button type="button" className="compose-send-btn" onClick={handleSend}>
                    ENVIAR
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
