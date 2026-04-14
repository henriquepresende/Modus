import type { ReactNode, ChangeEvent } from 'react';
import { useMemo, useState } from 'react';
import { BriefcaseBusiness, Download, Filter, Pencil, Plus, Search, Trash2, UserPlus, Users } from 'lucide-react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import '../styles/CustomerList.css';

type ProjectType = 'RESIDENCIAL' | 'COMERCIAL';
type ProjectStatus = 'EM PROJETO' | 'EM OBRA' | 'FINALIZADO';

interface ClientRow {
	id: number;
	name: string;
	project: string;
	projectType: ProjectType;
	projectStatus: ProjectStatus;
}

const PAGE_SIZE = 5;

const CLIENTS: ClientRow[] = [
	{ id: 1, name: 'Jonas Marcos', project: 'Projeto casa de luxo', projectType: 'RESIDENCIAL', projectStatus: 'EM PROJETO' },
	{ id: 2, name: 'Marcos Oliveira', project: 'Projeto casa de luxo', projectType: 'COMERCIAL', projectStatus: 'EM OBRA' },
	{ id: 3, name: 'João Silva', project: 'Projeto casa', projectType: 'RESIDENCIAL', projectStatus: 'FINALIZADO' },
	{ id: 4, name: 'Oliver Coutinho', project: 'Projeto prédio de luxo', projectType: 'COMERCIAL', projectStatus: 'EM PROJETO' },
	{ id: 5, name: 'Matheus Souza', project: 'Projeto condomínio', projectType: 'RESIDENCIAL', projectStatus: 'EM OBRA' },
	{ id: 6, name: 'Fernanda Lima', project: 'Projeto cobertura', projectType: 'RESIDENCIAL', projectStatus: 'EM PROJETO' },
	{ id: 7, name: 'Ricardo Alves', project: 'Projeto galpão', projectType: 'COMERCIAL', projectStatus: 'FINALIZADO' },
	{ id: 8, name: 'Camila Rocha', project: 'Projeto villa', projectType: 'RESIDENCIAL', projectStatus: 'EM OBRA' },
];

const AVATAR_COLORS = ['#1a3a5c', '#0369a1', '#374151', '#4f46e5', '#0d9488', '#7c3aed', '#b45309', '#065f46'];

function getInitials(name: string) {
	return name
		.split(' ')
		.slice(0, 2)
		.map((part) => part[0])
		.join('')
		.toUpperCase();
}

function getAvatarColor(id: number) {
	return AVATAR_COLORS[id % AVATAR_COLORS.length];
}

function getStatusInfo(status: ProjectStatus) {
	switch (status) {
		case 'EM PROJETO':
			return { label: 'Em projeto', className: 'is-project' };
		case 'EM OBRA':
			return { label: 'Em obra', className: 'is-work' };
		case 'FINALIZADO':
			return { label: 'Finalizado', className: 'is-done' };
		default:
			return { label: status, className: 'is-project' };
	}
}

function StatCard({ icon, label, value, note }: { icon: ReactNode; label: string; value: string | number; note: string }) {
	return (
		<article className="customer-stat-card">
			<div className="customer-stat-card__icon">{icon}</div>
			<div>
				<p className="customer-stat-card__label">{label}</p>
				<p className="customer-stat-card__value">{value}</p>
				<p className="customer-stat-card__note">{note}</p>
			</div>
		</article>
	);
}

export function CustomerList() {
	const [search, setSearch] = useState('');
	const [currentPage, setCurrentPage] = useState(1);

	const filteredClients = useMemo(() => {
		const query = search.trim().toLowerCase();

		if (!query) {
			return CLIENTS;
		}

		return CLIENTS.filter((client) =>
			[client.name, client.project, client.projectType, client.projectStatus]
				.some((value) => value.toLowerCase().includes(query)),
		);
	}, [search]);

	const totalPages = Math.max(1, Math.ceil(filteredClients.length / PAGE_SIZE));
	const safePage = Math.min(currentPage, totalPages);
	const startIndex = (safePage - 1) * PAGE_SIZE;
	const pageClients = filteredClients.slice(startIndex, startIndex + PAGE_SIZE);

	const activeClients = CLIENTS.filter((client) => client.projectStatus !== 'FINALIZADO').length;
	const newClients = 8;
	const ongoingProjects = CLIENTS.filter((client) => client.projectStatus === 'EM OBRA').length;

	function handleSearch(event: ChangeEvent<HTMLInputElement>) {
		setSearch(event.target.value);
		setCurrentPage(1);
	}

	function handleNewClient() {
		window.alert('Abrir cadastro de novo cliente.');
	}

	function handleExport() {
		const csv = [
			['Nome', 'Projeto', 'Tipo', 'Status'].join(','),
			...filteredClients.map((client) => [client.name, client.project, client.projectType, client.projectStatus].join(',')),
		].join('\n');

		const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = 'clientes.csv';
		link.click();
		URL.revokeObjectURL(url);
	}

	return (
		<div className="customer-list-page">
			<Sidebar />

			<main className="customer-list-main">
				<Header />

				<section className="customer-list-content">
					<div className="customer-list-page-header">
						<div>
							<h1 className="customer-list-title">Clientes do escritório</h1>
							<p className="customer-list-subtitle">Gerencie sua carteira de clientes e projetos ativos.</p>
						</div>

						<button type="button" className="customer-list-primary-button" onClick={handleNewClient}>
							<Plus size={16} />
							Criar um novo cliente
						</button>
					</div>

					<div className="customer-list-stats">
						<StatCard icon={<Users size={20} />} label="Clientes ativos" value={activeClients} note="+3,2%" />
						<StatCard icon={<UserPlus size={20} />} label="Novos clientes/mês" value={newClients} note="+12%" />
						<StatCard icon={<BriefcaseBusiness size={20} />} label="Projetos em andamento" value={ongoingProjects} note="Estável" />
					</div>

					<div className="customer-list-card">
						<div className="customer-list-toolbar">
							<label className="customer-list-search">
								<Search size={16} />
								<input
									type="search"
									value={search}
									onChange={handleSearch}
									placeholder="Buscar por nome, empresa ou projeto..."
								/>
							</label>

							<div className="customer-list-toolbar-actions">
								<button type="button" className="customer-list-secondary-button">
									<Filter size={16} />
									Filtrar
								</button>
								<button type="button" className="customer-list-secondary-button" onClick={handleExport}>
									<Download size={16} />
									Exportar
								</button>
							</div>
						</div>

						<div className="customer-list-table-wrap">
							<table className="customer-list-table">
								<thead>
									<tr>
										<th>Nome do cliente</th>
										<th>Tipo de projeto</th>
										<th>Status do projeto</th>
										<th>Ações</th>
									</tr>
								</thead>

								<tbody>
									{pageClients.length === 0 ? (
										<tr>
											<td colSpan={4} className="customer-list-empty">Nenhum cliente encontrado.</td>
										</tr>
									) : (
										pageClients.map((client) => {
											const statusInfo = getStatusInfo(client.projectStatus);

											return (
												<tr key={client.id}>
													<td>
														<div className="customer-list-person">
															<div className="customer-list-avatar" style={{ backgroundColor: getAvatarColor(client.id) }}>
																{getInitials(client.name)}
															</div>
															<div>
																<strong>{client.name}</strong>
																<span>{client.project}</span>
															</div>
														</div>
													</td>
													<td>
														<span className={`customer-list-tag customer-list-tag--${client.projectType === 'RESIDENCIAL' ? 'res' : 'com'}`}>
															{client.projectType}
														</span>
													</td>
													<td>
														<div className={`customer-list-status ${statusInfo.className}`}>
															<span className="customer-list-status-dot" />
															{statusInfo.label}
														</div>
													</td>
													<td>
														<div className="customer-list-actions">
															<button type="button" aria-label={`Editar ${client.name}`}>
																<Pencil size={16} />
															</button>
															<button type="button" aria-label={`Excluir ${client.name}`}>
																<Trash2 size={16} />
															</button>
														</div>
													</td>
												</tr>
											);
										})
									)}
								</tbody>
							</table>
						</div>

						<div className="customer-list-footer">
							<span>
								Mostrando {filteredClients.length === 0 ? 0 : startIndex + 1}-{Math.min(startIndex + PAGE_SIZE, filteredClients.length)} de {filteredClients.length} clientes
							</span>

							<div className="customer-list-pagination">
								<button type="button" disabled={safePage === 1} onClick={() => setCurrentPage((page) => page - 1)}>
									Anterior
								</button>

								{Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
									<button
										key={page}
										type="button"
										className={page === safePage ? 'is-active' : ''}
										onClick={() => setCurrentPage(page)}
									>
										{page}
									</button>
								))}

								<button type="button" disabled={safePage === totalPages} onClick={() => setCurrentPage((page) => page + 1)}>
									Próximo
								</button>
							</div>
						</div>
					</div>
				</section>
			</main>
		</div>
	);
}

export default CustomerList;
