# Modus

O Modus é um sistema de gestão de projetos arquitetônicos desenvolvido para escritórios que conduzem múltiplos projetos simultaneamente. Seu objetivo é centralizar e organizar as informações das atividades, respeitando a sequência metodológica do processo de elaboração arquitetônica — do estudo preliminar à entrega final — e oferecendo visibilidade clara sobre o status de cada tarefa: concluída, em andamento, bloqueada ou dependente de outras etapas.

Além do controle de tarefas e prazos, o sistema registra o histórico de contatos entre arquiteto e cliente, consolidando em um único lugar o que foi enviado, quando e por qual meio. Com isso, o Modus elimina a dispersão de informações entre ferramentas desconexas, reduz o retrabalho e facilita tanto a coordenação interna da equipe quanto a comunicação com os clientes.

## Alunos integrantes da equipe

* Wanessa de Oliveira Marcos
* Amanda Bicalho Silva
* Joaquim Antonio Soares Camargos Souza
* Bernardo Sousa Polakiewicz
* Henrique Pereira Resende Rocha
* Gustavo Henrique Saraiva Luz

## Professores responsáveis

* Eveline Alonso Veloso
* Juliana Amaral Baroni de Carvalho

## Instruções de utilização

Para rodar o Modus localmente na sua máquina, você precisará configurar tanto o Back-end quanto o Front-end. Siga os passos abaixo:

### 📋 Pré-requisitos
Certifique-se de ter instalado em sua máquina:
* **Node.js** (e npm)
* **PHP** e **Composer** (para o Back-end)
* Um servidor de banco de dados (MySQL, XAMPP, ou Docker)

---

### 1️⃣ Configurando o Banco de Dados e Back-end (Laravel)
Abra um terminal e acesse a pasta do back-end:
```bash
cd Codigo/backend
```
Instale as dependências do PHP:
```bash
composer install
```
Crie o arquivo de ambiente e gere a chave da aplicação:
```bash
cp .env.example .env
php artisan key:generate
```
Observação: Configure as credenciais do seu banco de dados no arquivo .env gerado.

Rode as migrations para criar as tabelas e inicie o servidor:
```bash
php artisan migrate
php artisan serve
```
O back-end estará rodando em http://localhost:8000.

### 2️⃣ Configurando o Front-end (React + Vite)
Abra um novo terminal (mantenha o do back-end rodando) e acesse a pasta do front-end:

```bash
cd Codigo/frontend
```
Instale as dependências do Node:
```bash
npm install
```
Inicie o servidor de desenvolvimento:
```bash
npm run dev
```
O front-end estará disponível no navegador, geralmente em http://localhost:5173/.

(Para instruções mais detalhadas do front-end, consulte o arquivo README.md específico na pasta Codigo/frontend).
