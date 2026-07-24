
# 🚀 Frontend - React + Vite

Este projeto utiliza **React + TypeScript + Vite** para desenvolvimento do frontend.

---

## 📋 Pré-requisitos

Antes de começar, você precisa ter instalado:

- Node.js (versão LTS recomendada)
- npm (vem junto com o Node)

Verifique se está instalado:
```bash
node -v
npm -v
⚙️ Instalação do projeto
Acesse a pasta do frontend:
cd Codigo/frontend
Instale as dependências:
npm install
▶️ Rodando o projeto

Para iniciar o servidor de desenvolvimento:

npm run dev

Após isso, o terminal irá mostrar algo como:

Local: http://localhost:5173/

Abra esse link no navegador.

📁 Estrutura do projeto

Principais pastas e arquivos:

frontend/
│-- public/          # Arquivos estáticos
│-- src/             # Código fonte da aplicação
│   │-- assets/      # Imagens e arquivos
|   |-- config/      # API rotas config
|   |-- services/    # Faz as requisições para o backend
│   │-- components/  # Componentes reutilizáveis
│   │-- pages/       # Uma pasta por página
|       |-- NomePagina/ # Guarda a pagina e sua stylesheet
|           |--Pagina.tsx
|           |--Pagina.css
            |--componentes/ # subcomponentes "burros" que nao envolvem regras de negocio de uma página/domínio
|   |-- styles       # paginas de estilo globais
|   |-- features/    # Componentes específicos de uma feature(usados apenas naquela page) que envolvem regras de negocio
|   |-- hooks/       # Hooks personalizados
│   │-- App.tsx      # Layout principal(tudo que estará em todas as pages)
│   │-- main.tsx     # Ponto de entrada
│
│-- index.html       # HTML principal
│-- package.json     # Dependências e scripts
│-- vite.config.ts   # Configuração do Vite
🛠️ Scripts disponíveis
npm run dev       # Inicia o servidor de desenvolvimento
npm run build     # Gera versão de produção
npm run preview   # Visualiza build de produção

# usar arquivos barris (index.js) apenas em features que compartilham mesmo pasta ex: Se você tem uma pasta de botões globais provavelmente quem consome os botões geralmente vai usar vários deles no mesmo arquivo.

❗ Possíveis erros comuns

Erro: porta já em uso
O Vite irá sugerir outra porta automaticamente.

Erro: node_modules faltando

npm install