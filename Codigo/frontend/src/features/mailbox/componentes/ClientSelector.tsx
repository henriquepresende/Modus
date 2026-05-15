import '../styles/ClientSelector.css';

export function ClientSelector({ selectedClient, onClientChange, clients }) {
    return (
        <div className="client-selector">
            <label className="client-label">CLIENTE SELECIONADO</label>
            <select 
                className="client-dropdown" 
                value={selectedClient}
                onChange={(e) => onClientChange(e.target.value)}
            >
                {clients && clients.map((client) => (
                    <option key={client.id} value={client.id}>
                        {client.name}
                    </option>
                ))}
            </select>
        </div>
    );
}
