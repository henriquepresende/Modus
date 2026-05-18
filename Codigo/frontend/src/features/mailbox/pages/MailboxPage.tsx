import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sidebar } from '../../auth/pages/Sidebar';
import { Header } from '../../auth/pages/Header';
import { ClientSelector } from '../componentes/ClientSelector';
import { EmailThread } from '../componentes/EmailThread';
import '../styles/Mailbox.css';

export function MailboxPage() {
    const [selectedClient, setSelectedClient] = useState('carlos-jose');

    const clients = [
        { id: 'carlos-jose', name: 'Carlos José Almeida Junior' },
        { id: 'client-2', name: 'Cliente 2' },
        { id: 'client-3', name: 'Cliente 3' },
    ];

    const emails = [
        {
            id: 1,
            sender: 'Ricardo Menezes',
            senderLabel: 'ARQ. RICARDO MENEZES',
            subject: 'Atualização: Plantas do Pavimento Superior',
            date: '10 Outubro 2023, 10:45 AM',
            greeting: 'Prezados,',
            body: 'Espero que este e-mail os encontre bem.\n\nConforme discutido em nossa última reunião técnica presencial, estamos enviando as revisões detalhadas das plantas estruturais do pavimento superior. As alterações focam na otimização do vão da sala de estar e na inclusão da claraboia técnica solicitada para o corredor dos quartos.',
            highlightsTitle: 'Pontos principais da revisão:',
            highlights: [
                'Ampliação da área útil da suite master em 4.5m².',
                'Ajuste no pé-direito duplo para acomodação do sistema de climatização central.',
                'Detalhamento de pontos elétricos para o novo projeto de iluminação editorial.'
            ],
            additionalInfo: 'Em anexo, você encontrará os arquivos em PDF e o link para visualização do modelo 3D no BIM Cloud.',
            signature: {
                name: 'Ricardo Menezes',
                title: 'Arquiteto Sênior | MODUS Gestão Arquitetônica'
            },
            attachments: [
                { name: 'planta_pav_rev02.pdf', size: '2.3 MB' },
                { name: 'render_vão_central.jpg', size: '1.8 MB' }
            ],
            viewedBy: {
                text: 'Visualizado por 2 destinatários',
                avatars: [
                    { initials: 'CJ', name: 'Carlos José', color: '#E8EDF5' },
                    { initials: 'RM', name: 'Ricardo Menezes', color: '#F5E8ED' }
                ]
            },
            actions: []
        },
        {
            id: 2,
            sender: 'Coordenação Hídrica',
            senderLabel: 'COORDENAÇÃO HÍDRICA',
            subject: 'Aprovação de Cronograma - Etapa 2',
            date: 'Ontem, 04:30 PM',
            greeting: null,
            body: null,
            highlightsTitle: null,
            highlights: [],
            additionalInfo: null,
            signature: null,
            attachments: [],
            viewedBy: null,
            actions: []
        },
        {
            id: 3,
            sender: 'Ricardo Menezes',
            senderLabel: 'ARQ. RICARDO MENEZES',
            subject: 'Relatório de Materiais e Orçamentos',
            date: '12 Out 2023',
            greeting: null,
            body: null,
            highlightsTitle: null,
            highlights: [],
            additionalInfo: null,
            signature: null,
            attachments: [],
            viewedBy: null,
            actions: []
        }
    ];

    return (
        <div className="app-container">
            <Sidebar />
            <main className="mailbox-main-container">
                <Header />
                <div className="mailbox-container">
            <div className="mailbox-header">
                <div className="mailbox-title-section">
                    <h1 className="mailbox-title">Histórico de Emails com {clients.find(c => c.id === selectedClient)?.name}</h1>
                    <p className="mailbox-subtitle">Gerencie a comunicação com seus clientes</p>
                    <ClientSelector 
                        selectedClient={selectedClient}
                        onClientChange={setSelectedClient}
                        clients={clients}
                    />
                </div>
                <Link to="/mailbox/write" className="write-btn">
                    + Escrever
                </Link>
            </div>

            <div className="emails-list">
                {emails.map((email) => (
                    <EmailThread key={email.id} email={email} />
                ))}
            </div>
                </div>
            </main>
        </div>
    );
}
