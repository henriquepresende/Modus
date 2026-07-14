import './Clients.css';
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Edit2, Trash2 } from 'lucide-react';
import { ModalConfirm } from '../../components/ModalConfirm/ModalConfirm';
import { API_BASE_URL } from '../../config/api.config';

export interface Client {
  id: number;
  user_id: number;
  name: string;
  email: string;
  document: string;
  phone: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  user: {
    id: number;
    name: string;
    email: string;
    status: boolean;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
  };
  projectType?: 'RESIDENCIAL' | 'COMERCIAL';
  projectName?: string;
  projectStatus?: 'ATIVO' | 'PAUSADO' | 'CONCLUÍDO';
}

// ─── Helpers ──────────────────────────────────────────────────────────────

function getStatusBadgeClass(status?: string) {
  switch (status?.toUpperCase()) {
    case 'ATIVO': return 'status-badge--ativo';
    case 'PAUSADO': return 'status-badge--pausado';
    case 'CONCLUÍDO': return 'status-badge--concluido';
    default: return 'status-badge--ativo';
  }
}

function getStatusLabel(status?: string) {
  return status || 'ATIVO';
}

// ─── Page ─────────────────────────────────────────────────────────────────

const PAGE_SIZE = 10;

export function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const navigate = useNavigate();

  // ── Fetch clientes ─────────────────────────────────────────────────────
  useEffect(() => {
    const loadClients = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/clients`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });

        const data = await res.json();

        if (!res.ok) {
          console.error('Erro ao carregar clientes:', data.message);
          return;
        }

        setClients(data.clients || []);
      } catch (err) {
        console.error('Erro ao carregar clientes:', err);
      } finally {
        setLoading(false);
      }
    };

    loadClients();
  }, []);

  // ── Busca com prioridade no ID ─────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return clients;

    // Separa resultados por prioridade
    const matchById = clients.filter((c) => c.id.toString().includes(q));
    const matchByOther = clients.filter(
      (c) =>
        !matchById.includes(c) &&
        (c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.document.toLowerCase().includes(q) ||
          (c.projectName ?? '').toLowerCase().includes(q))
    );

    // Retorna ID primeiro, depois outros
    return [...matchById, ...matchByOther];
  }, [clients, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageClients = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  // ── Handlers ─────────────────────────────────────────────────────────
  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setSearch(e.target.value);
    setCurrentPage(1);
  }

  async function handleDelete(id: number) {
    try {
      setDeleteLoading(true);
      const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao excluir cliente');
      }

      setClients((prev) => prev.filter((c) => c.id !== id));
      setModalIsOpen(false);
      setSelectedClientId(null);
    } catch (err) {
      console.error('Erro ao excluir cliente:', err);
    } finally {
      setDeleteLoading(false);
    }
  }

  function handleEdit(id: number) {
    navigate(`/clients/${id}`);
  }

  function openDeleteModal(id: number) {
    setSelectedClientId(id);
    setModalIsOpen(true);
  }

  function handleNewClient() {
    navigate('/clients/register');
  }

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <>
      <div className="customers-content">
        {/* Page Header */}
        <div className="customers-page-header">
          <div>
            <h1 className="page-title">Clientes</h1>
            <p className="page-subtitle">Base de contratantes e contatos por projeto</p>
          </div>
          <button className="btn-new" onClick={handleNewClient}>
            <Plus size={18} />
            Adicionar cliente
          </button>
        </div>

        {/* Table */}
        <div className="table-card">
          {/* Toolbar */}
          <div className="table-toolbar">
            <div className="search-wrap">
              <Search size={16} />
              <input
                className="search-input"
                type="text"
                placeholder="Buscar por ID, nome, email, documento..."
                value={search}
                onChange={handleSearch}
              />
            </div>
          </div>

          {/* Table Content */}
          <div className="table-scroll">
            <table className="clients-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Cliente</th>
                  <th>Documento</th>
                  <th>Projeto Vinculado</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="table-empty">
                      <span className="spinner" /> Carregando clientes...
                    </td>
                  </tr>
                ) : pageClients.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="table-empty">
                      {search ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado.'}
                    </td>
                  </tr>
                ) : (
                  pageClients.map((client) => (
                    <tr key={client.id}>
                      {/* ID */}
                      <td>
                        <span>{client.id}</span>
                      </td>

                      {/* Cliente */}
                      <td>
                        <div className="client-cell">
                          <p className="client-name">{client.name}</p>
                          <p className="client-sub">{client.email}</p>
                        </div>
                      </td>

                      {/* Documento */}
                      <td>
                        <span>{client.document}</span>
                      </td>

                      {/* Projeto Vinculado */}
                      <td>
                        <span>{client.projectName || '—'}</span>
                      </td>

                      {/* Status */}
                      <td>
                        <button className={`status-badge ${getStatusBadgeClass(client.projectStatus)}`}>
                          {getStatusLabel(client.projectStatus)}
                        </button>
                      </td>

                      {/* Ações */}
                      <td>
                        <div className="actions-cell">
                          <button
                            className="action-btn"
                            onClick={() => handleEdit(client.id)}
                            title="Editar"
                          >
                            <Edit2 size={26} />
                          </button>
                          <button
                            className="action-btn action-btn--del"
                            onClick={() => openDeleteModal(client.id)}
                            disabled={deleteLoading}
                            title="Excluir"
                          >
                            <Trash2 size={32} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {!loading && pageClients.length > 0 && (
            <div className="table-footer">
              <span className="pagination-info">
                Mostrando{' '}
                <strong>{filtered.length === 0 ? 0 : pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)}</strong>{' '}
                de <strong>{filtered.length}</strong> clientes
              </span>
              <div className="pagination">
                <button
                  className="page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  Anterior
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    className={`page-btn ${p === currentPage ? 'page-btn--active' : ''}`}
                    onClick={() => setCurrentPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  className="page-btn"
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  Próximo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Confirmação */}
      <ModalConfirm
        isOpen={modalIsOpen}
        onCancel={() => {
          setModalIsOpen(false);
          setSelectedClientId(null);
        }}
        onConfirm={() => {
          if (selectedClientId) {
            handleDelete(selectedClientId);
          }
        }}
        titulo="Deseja realmente excluir este cliente?"
      />
    </>
  );
}

export default Clients;