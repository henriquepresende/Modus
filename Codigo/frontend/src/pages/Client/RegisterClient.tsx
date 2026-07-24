import './RegisterUpdateClient.css';
import { Input } from '../../components/Input/Input';
import { Button } from '../../components/Button/Button';
import { Form } from '../../components/Form/Form';
import { Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ModalWarning } from '../../components/ModalWarning/ModalWarning';
import axiosIns from '../../services/axios';
import axios from 'axios';

export function RegisterClient() {

  const navigate = useNavigate()
  const [modalIsOpen, setModalIsOpen] = useState(false)
  const [subtitle, setSubtitle] = useState('')
  const [title, setTitle] = useState('')
  const [cepLoading, setCepLoading] = useState(false)
  const [addressFields, setAddressFields] = useState({
    logradouro: '',
    bairro: '',
    cidade: '',
    estado: '',
    complemento: '',
    numero: '',
    cep: '',
  })

  async function handleCepBlur(cep: string) {
    const cleaned = cep.replace(/\D/g, '')
    if (cleaned.length !== 8) return

    setCepLoading(true)
    try {
      const res = await axios.get(`https://viacep.com.br/ws/${cleaned}/json/`)
      if (res.data.erro) {
        setTitle('CEP não encontrado')
        setSubtitle('Verifique o CEP informado e tente novamente.')
        setModalIsOpen(true)
        return
      }
      setAddressFields(prev => ({
        ...prev,
        logradouro: res.data.logradouro || '',
        bairro: res.data.bairro || '',
        cidade: res.data.localidade || '',
        estado: res.data.uf || '',
        cep: cleaned,
      }))
    } catch {
      setTitle('Erro ao buscar CEP')
      setSubtitle('Não foi possível consultar o CEP. Preencha manualmente.')
      setModalIsOpen(true)
    } finally {
      setCepLoading(false)
    }
  }

  async function handleRegisterSubmit(data: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    document: string;
    phone: string;
    logradouro: string;
    numero: string;
    complemento: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  }) {

    try {
      const { logradouro, numero, complemento, bairro, cidade, estado, cep, ...clientData } = data

      const payload = {
        ...clientData,
        role_id: 2,
        logradouro,
        numero,
        complemento,
        bairro,
        cidade,
        estado,
        cep,
      }
      await axiosIns.post('/clients', payload)

      setTitle('Cliente registrado com sucesso!')
      setSubtitle("O novo cliente foi salvo com sucesso")
      setModalIsOpen(true)
      navigate('/clients');

    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const mensagem =
          err.response?.data?.message ||
          "Tente novamente daqui a um tempo";

        setTitle("O cliente não pôde ser registrado")
        setSubtitle(mensagem)
        setModalIsOpen(true)

      } else {
        setTitle("Houve um erro inesperado")
        setSubtitle("Tente novamente daqui a um tempo")
        setModalIsOpen(true)
      }
    }
  }

  return (
    <>
      <Form onSubmit={handleRegisterSubmit} titulo={"Cadastro de Cliente"} subtitulo={"Dados de contato e contrato do contratante"}>

        {/* ── Campo de Nome ── */}
        <div className="form-row full-width">
          <Input
            label={"NOME / RAZÃO SOCIAL"}
            id={"name"}
            type="text"
            placeholder="Digite o nome completo"
            required
          />
        </div>

        {/* ── Documento e Telefone lado a lado ── */}
        <div className="form-row two-columns">
          <Input
            label={"DOCUMENTO (CPF/CNPJ)"}
            id={"document"}
            type="text"
            placeholder="000.000.000-00"
            required
          />
          <Input
            label={"TELEFONE"}
            id={"phone"}
            type="text"
            placeholder="(31) 99900-1123"
            required
          />
        </div>

        {/* ── Email ── */}
        <div className="form-row full-width">
          <Input
            label={"E-MAIL"}
            id={"email"}
            type="email"
            placeholder="exemplo@email.com"
            required
          />
        </div>

        {/* ── Senhas ── */}
        <div className="form-row two-columns">
          <Input
            label={"SENHA"}
            id={"password"}
            type="password"
            placeholder="********"
            required
          />
          <Input
            label={"CONFIRMAR SENHA"}
            id={"password_confirmation"}
            type="password"
            placeholder="********"
            required
          />
        </div>

        {/* ── Endereço - CEP ── */}
        <div className="form-row full-width">
          <Input
            label={cepLoading ? "CEP (buscando...)" : "CEP"}
            id={"cep"}
            type="text"
            placeholder="00000-000"
            value={addressFields.cep}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAddressFields(prev => ({ ...prev, cep: e.target.value }))}
            onBlur={(e: React.FocusEvent<HTMLInputElement>) => handleCepBlur(e.target.value)}
            required
          />
        </div>

        {/* ── Logradouro e Número ── */}
        <div className="form-row two-columns">
          <Input
            label={"LOGRADOURO"}
            id={"logradouro"}
            type="text"
            placeholder="Rua, Avenida..."
            value={addressFields.logradouro}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAddressFields(prev => ({ ...prev, logradouro: e.target.value }))}
            required
          />
          <Input
            label={"NÚMERO"}
            id={"numero"}
            type="text"
            placeholder="123"
            value={addressFields.numero}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAddressFields(prev => ({ ...prev, numero: e.target.value }))}
            required
          />
        </div>

        {/* ── Complemento ── */}
        <div className="form-row full-width">
          <Input
            label={"COMPLEMENTO"}
            id={"complemento"}
            type="text"
            placeholder="Apto, Bloco... (opcional)"
            value={addressFields.complemento}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAddressFields(prev => ({ ...prev, complemento: e.target.value }))}
          />
        </div>

        {/* ── Bairro ── */}
        <div className="form-row full-width">
          <Input
            label={"BAIRRO"}
            id={"bairro"}
            type="text"
            placeholder="Nome do bairro"
            value={addressFields.bairro}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAddressFields(prev => ({ ...prev, bairro: e.target.value }))}
            required
          />
        </div>

        {/* ── Cidade e Estado ── */}
        <div className="form-row two-columns">
          <Input
            label={"CIDADE"}
            id={"cidade"}
            type="text"
            placeholder="Nome da cidade"
            value={addressFields.cidade}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAddressFields(prev => ({ ...prev, cidade: e.target.value }))}
            required
          />
          <Input
            label={"ESTADO (UF)"}
            id={"estado"}
            type="text"
            placeholder="MG"
            maxLength={2}
            value={addressFields.estado}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAddressFields(prev => ({ ...prev, estado: e.target.value.toUpperCase() }))}
            required
          />
        </div>

        {/* ── Botões de Ação ── */}
        <div className="button-group">
          <Button type='submit' className='btn-save'>
            <Save size={16} />
            SALVAR CLIENTE
          </Button>

          <button type='button' className='btn-cancel-link' onClick={() => navigate('/clients')}>
            CANCELAR
          </button>
        </div>
      </Form>
      
      <ModalWarning
        isOpen={modalIsOpen}
        titulo={title}
        subtitulo={subtitle}
        onCancel={() => setModalIsOpen(false)}
      />
    </>
  );
}