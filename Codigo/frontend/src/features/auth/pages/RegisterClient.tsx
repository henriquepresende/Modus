import '../styles/RegisterUpdateClient.css';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Input } from '../componentes/Input';
import { Button } from '../componentes/Button';
import { Form } from '../componentes/Form';
import { Save, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ModalWarning } from '../componentes/ModalWarning';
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
    <div className="app-container client">
      <Sidebar />
      <div className="main-content">
        <Header />
        <Form onSubmit={handleRegisterSubmit} titulo={"Cadastrar cliente"} subtitulo={"Adicione os dados do novo cliente"}>

          {/* ── Dados pessoais ── */}
          <Input
            label={"NOME"}
            id={"name"}
            type="text"
            placeholder="Digite o nome completo"
            required
          />

          <Input
            label={"EMAIL"}
            id={"email"}
            type="email"
            placeholder="exemplo@gmail.com"
            required
          />

          <Input
            label={"DOCUMENTO (CPF OU CNPJ)"}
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

          {/* ── Endereço ── */}
          <Input
            label={cepLoading ? "CEP (buscando...)" : "CEP"}
            id={"cep"}
            type="text"
            placeholder="00000-000"
            value={addressFields.cep}
            onChange={e => setAddressFields(prev => ({ ...prev, cep: e.target.value }))}
            onBlur={e => handleCepBlur(e.target.value)}
            required
          />

          <Input
            label={"LOGRADOURO"}
            id={"logradouro"}
            type="text"
            placeholder="Rua, Avenida..."
            value={addressFields.logradouro}
            onChange={e => setAddressFields(prev => ({ ...prev, logradouro: e.target.value }))}
            required
          />

          <Input
            label={"NÚMERO"}
            id={"numero"}
            type="text"
            placeholder="123"
            value={addressFields.numero}
            onChange={e => setAddressFields(prev => ({ ...prev, numero: e.target.value }))}
            required
          />

          <Input
            label={"COMPLEMENTO"}
            id={"complemento"}
            type="text"
            placeholder="Apto, Bloco... (opcional)"
            value={addressFields.complemento}
            onChange={e => setAddressFields(prev => ({ ...prev, complemento: e.target.value }))}
          />

          <Input
            label={"BAIRRO"}
            id={"bairro"}
            type="text"
            placeholder="Nome do bairro"
            value={addressFields.bairro}
            onChange={e => setAddressFields(prev => ({ ...prev, bairro: e.target.value }))}
            required
          />

          <Input
            label={"CIDADE"}
            id={"cidade"}
            type="text"
            placeholder="Nome da cidade"
            value={addressFields.cidade}
            onChange={e => setAddressFields(prev => ({ ...prev, cidade: e.target.value }))}
            required
          />

          <Input
            label={"ESTADO (UF)"}
            id={"estado"}
            type="text"
            placeholder="MG"
            maxLength={2}
            value={addressFields.estado}
            onChange={e => setAddressFields(prev => ({ ...prev, estado: e.target.value.toUpperCase() }))}
            required
          />

          <div className="button-group">
            <Button type='submit' className='btn-save'>
              <Save size={16} />
              SALVAR
            </Button>

            <Button type='button' className='btn-cancel' onClick={() => navigate('/clients')}>
              <X size={16} />
              CANCELAR
            </Button>
          </div>
        </Form>
      </div>

      <ModalWarning
        isOpen={modalIsOpen}
        titulo={title}
        subtitulo={subtitle}
        onCancel={() => setModalIsOpen(false)}
      />
    </div>
  );
}