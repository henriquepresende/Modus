import './ClientSelector.css';

interface Client {
    id: number
    name: string
    // ajuste os campos conforme sua interface real
}

interface ClientSelectorProps {
    selectedClient: number | null
    onClientChange: (id: number) => void
    clients: Client[]
}

export function ClientSelector({ selectedClient, onClientChange, clients }: ClientSelectorProps) {
    return (
        <div className="client-selector">
            <label className="client-label">CLIENTE SELECIONADO</label>
            <select 
                className="client-dropdown" 
                value={selectedClient ?? ''}
                onChange={(e) => onClientChange(Number(e.target.value))}
            >
                {clients && clients.map((client: Client) => (
                    <option key={client.id} value={client.id}>
                        {client.name}
                    </option>
                ))}
            </select>
        </div>
    );
}
