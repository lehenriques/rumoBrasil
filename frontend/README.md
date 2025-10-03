# Teste vaga Desenvolvedor
Desenvolver um sistema de transações.

## 🔗 Links Rápidos

- 📦 [Coleção Insomnia/Postman](../Arquivo%20para%20testar%20api/Insomnia_2025-10-02.yaml)

## 🚀 Tecnologias

- **React 18** - Biblioteca UI
- **TypeScript** - Tipagem estática
- **Vite** - Build tool
- **Tailwind CSS** - Estilização
- **React Router** - Navegação
- **Lucide React** - Ícones
- **Docker** - Containerização

## 📋 Pré-requisitos

- Node.js 18+
- npm ou yarn
- Docker e Docker Compose (opcional)

## 🔧 Instalação

### Desenvolvimento Local

1. **Clone o repositório**
```bash
git clone git@github.com:lehenriques/rumoBrasil.git
cd rumoBrasil/frontend
```

2. Instale as dependências:

```bash
npm install
```

3. Crie o arquivo `.env`:

```bash
cp .env.example .env
```

4. Configure a URL da API no `.env`:

```
VITE_API_BASE_URL=http://localhost:8081/api
```

5. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

O aplicativo estará disponível em `http://localhost:3000`

### Docker

1. Build e inicie os containers:

```bash
docker-compose up -d
```

2. Acesse o aplicativo em `http://localhost:3000`


## 🔐 Credenciais Padrão

```
Email: admin@example.com
Senha: password
```

## 📡 Endpoints da API

A aplicação consome os seguintes endpoints:

### Autenticação
- `POST /api/login` - Login
- `POST /api/logout` - Logout
- `GET /api/me` - Usuário autenticado

### Clientes
- `GET /api/customers` - Listar clientes
- `POST /api/customers` - Criar cliente
- `GET /api/customers/:id` - Detalhes do cliente
- `PUT /api/customers/:id` - Atualizar cliente
- `DELETE /api/customers/:id` - Deletar cliente

### Transações
- `GET /api/transactions` - Listar transações
- `POST /api/transactions` - Criar transação
- `GET /api/customers/:id/transactions` - Transações do cliente

## 🛠️ Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview da build
npm run preview

# Lint
npm run lint
```

## 🐳 Docker

### Build da imagem

```bash
docker build -t admin-dashboard .
```

### Executar com Docker Compose

```bash
docker-compose up -d
```

### Parar os containers

```bash
docker-compose down
```

## 📦 Build para Produção

```bash
npm run build
```

Os arquivos de produção serão gerados na pasta `dist/`


## 📝 Licença

Este projeto está sob a licença MIT.
