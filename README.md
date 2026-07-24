<p align="center">
  <img src="./Artefatos/imgs_modus/modus1.svg" alt="Logo do Modus" width="180"/>
</p>

<h1 align="center">Modus</h1>

<h4 align="center">
  Não apenas um modo de ver e fazer, mas Modus...
</h4>

---

## 📐 Sobre o projeto

O **Modus** é um sistema de gestão de projetos arquitetônicos desenvolvido para escritórios que conduzem múltiplos projetos simultaneamente. Seu objetivo é centralizar e organizar as informações das atividades, respeitando a sequência metodológica do processo de elaboração arquitetônica — do estudo preliminar à entrega final — e oferecendo visibilidade clara sobre o status de cada tarefa: **concluída**, **em andamento** ou **cancelada**.

Além do controle de tarefas e prazos, o sistema registra o histórico de contatos entre arquiteto e cliente, consolidando em um único lugar o que foi enviado, quando e por qual meio. Com isso, o Modus elimina a dispersão de informações entre ferramentas desconexas, reduz o retrabalho e facilita tanto a coordenação interna da equipe quanto a comunicação com os clientes.

## ✨ Funcionalidades

- **Cronograma visual (Gantt)** das etapas de cada projeto, da concepção à entrega final.
- **Status de tarefas** em tempo real: concluída, em andamento ou cancelada
- **Controle de acesso por perfil** (administrador, arquiteto e cliente), cada um com uma visão adequada ao seu papel.
- **Filtro "Suas tarefas"**, permitindo que cada arquiteto visualize apenas as atividades sob sua responsabilidade.
- **Histórico de contatos** entre arquiteto e cliente, com registro do que foi enviado, quando e por qual meio.
- **Visão exclusiva para o cliente**, sem operações de edição, garantindo transparência sem risco de alterações indevidas.

<p align="center">
  <img src="./Artefatos/imgs_modus/modus_video.gif" width="480" alt="Demonstração do Modus"/>
</p>

> **Nota:** o GitHub nem sempre reproduz vídeos `.mp4` referenciados por caminho relativo diretamente na página do README. Caso o vídeo acima não seja exibido, [clique aqui para assistir ao vídeo](./assets/demo.mp4) ou converta o arquivo para `.gif` para garantir a exibição inline.

## 🛠️ Tecnologias

**Frontend**
- React + TypeScript
- Vite
- Frappe Gantt (v1.2.2)

**Backend**
- PHP
- Laravel
- Docker (containerização do ambiente)

## 👥 Integrantes do projeto

- Wanessa de Oliveira Marcos
- Amanda Bicalho Silva
- Joaquim Antonio Soares Camargos Souza
- Bernardo Sousa Polakiewicz
- Henrique Pereira Resende Rocha
- Gustavo Henrique Saraiva Luz
- Vitor Castro

## 🚀 Instruções de utilização

> _Assim que a primeira versão do sistema estiver disponível em produção, esta seção deverá ser complementada com o passo a passo completo de instalação e execução._
 
```bash
# Clonar o repositório
git clone <url-do-repositorio>
cd modus
 
# Instalar dependências do frontend
npm install
 
# Executar o frontend em ambiente de desenvolvimento
npm run dev
```
 
**Backend (PHP + Laravel via Docker)**
 
```bash
# Subir os containers (backend, banco de dados, etc.)
docker compose up -d --build
 
# Instalar dependências do Laravel dentro do container
docker compose exec app composer install
 
# Copiar o arquivo de ambiente e gerar a chave da aplicação
docker compose exec app cp .env.example .env
docker compose exec app php artisan key:generate
 
# Rodar as migrations
docker compose exec app php artisan migrate
```
 
> _Ajuste os nomes dos serviços/comandos acima conforme o `docker-compose.yml` real do projeto._

## 📄 Licença
Este projeto está licenciado sob a Creative Commons Attribution 4.0 International (CC BY 4.0).
