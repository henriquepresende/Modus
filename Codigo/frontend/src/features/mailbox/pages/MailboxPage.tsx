import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sidebar } from '../../auth/pages/Sidebar';
import { Header } from '../../auth/pages/Header';
import { ClientSelector } from '../componentes/ClientSelector';
import { EmailThread } from '../componentes/EmailThread';
import axiosIns from '../../services/axios';
import '../styles/Mailbox.css';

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

export function MailboxPage() {
    const [clients, setClients] = useState<Client[]>([]);
    const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
    const [emails, setEmails] = useState<Email[]>([]);
    const [loadingClients, setLoadingClients] = useState(true);
    const [loadingEmails, setLoadingEmails] = useState(false);

    // Busca lista de clientes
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

    // Busca emails do arquiteto e filtra pelo cliente selecionado
    useEffect(() => {
        if (!selectedClientId) return;

        async function fetchEmails() {
            setLoadingEmails(true);
            try {
                const res = await axiosIns.get('/emails');
                const filtered = res.data.filter(
                    (email: Email) => email.id_client === selectedClientId
                );
                setEmails(filtered);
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
        <div className="app-container">
            <Sidebar />
            <main className="mailbox-main-container">
                <Header />
                <div className="mailbox-container">
                    <div className="mailbox-header">
                        <div className="mailbox-title-section">
                            <h1 className="mailbox-title">
                                Histórico de Emails com {selectedClient?.name ?? '...'}
                            </h1>
                            <p className="mailbox-subtitle">Gerencie a comunicação com seus clientes</p>

                            {!loadingClients && (
                                <ClientSelector
                                    selectedClient={String(selectedClientId)}
                                    onClientChange={(id) => setSelectedClientId(Number(id))}
                                    clients={clients.map(c => ({ id: String(c.id), name: c.name }))}
                                />
                            )}
                        </div>

                        <Link
                            to="/mailbox/write"
                            state={{ clients, selectedClientId }}
                            className="write-btn"
                        >
                            + Escrever
                        </Link>
                    </div>

                    <div className="emails-list">
                        {loadingEmails ? (
                            <p style={{ padding: '20px', color: '#888' }}>Carregando emails...</p>
                        ) : emails.length === 0 ? (
                            <p style={{ padding: '20px', color: '#888' }}>Nenhum email encontrado para este cliente.</p>
                        ) : (
                            emails.map((email) => (
                                <EmailThread key={email.id} email={email} />
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}