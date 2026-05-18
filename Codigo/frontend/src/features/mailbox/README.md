# Mailbox Feature

Página de Histórico de Emails com suporte a cliente selecionado.

## Componentes

- **MailboxPage**: Página principal com lista de emails
- **EmailThread**: Componente para exibir individual de email com expansão
- **ClientSelector**: Seletor dropdown de cliente

## Funcionalidades

- Seleção de cliente com dropdown
- Visualização de histórico de emails
- Expansão/recolhimento de emails para ver detalhes
- Exibição de anexos
- Informações de visualização
- Ações (agendar reunião, responder, imprimir)

## Estrutura

```
mailbox/
├── componentes/
│   ├── ClientSelector.tsx
│   └── EmailThread.tsx
├── pages/
│   └── MailboxPage.tsx
└── styles/
    ├── ClientSelector.css
    ├── EmailThread.css
    └── Mailbox.css
```
