# Teste vaga Desenvolvedor
Desenvolver um sistema de transações.

## 🚀 Links Rápidos

- 📦 [Coleção Insomnia/Postman](../Arquivo%20para%20testar%20api/Insomnia_2025-10-02.yaml)

## 📋 Funcionalidades

- ✅ Autenticação de administrador via API
- ✅ Cadastro completo de clientes (CRUD)
- ✅ Registro de transações (crédito e débito)
- ✅ Validação de saldo (débito não pode ser superior ao crédito disponível)
- ✅ Histórico completo de transações por cliente
- ✅ Exibição de saldo atual
- ✅ API RESTful separada do frontend
- ✅ Testes unitários e de integração com alta cobertura
- ✅ Migrations para versionamento do banco de dados

## 🚀 Instalação e Configuração

### Requisitos

- PHP 8.2 ou superior
- Composer
- MySQL 8.0 ou superior
- Laravel 12

### Instalação via Docker (Laravel Sail)

1. **Clone o repositório**
```bash
git clone git@github.com:lehenriques/rumoBrasil.git
cd rumoBrasil/backend
```

2. **Configure o arquivo .env**
```bash
cp .env.example .env
```

Ajuste as configurações do banco de dados no `.env`:
```env
DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=laravel
DB_USERNAME=sail
DB_PASSWORD=password
```

3. **Inicie os containers Docker**
```bash
./vendor/bin/sail up -d
```

4. **Instale as dependências**
```bash
./vendor/bin/sail composer install
```

5. **Gere a chave da aplicação**
```bash
./vendor/bin/sail artisan key:generate
```

6. **Execute as migrations**
```bash
./vendor/bin/sail artisan migrate
```

7. **Execute os seeders (opcional)**
```bash
./vendor/bin/sail artisan db:seed
```

A aplicação estará disponível em `http://localhost:8082`

### Instalação Manual (sem Docker)

1. **Clone o repositório**
```bash
git clone <repository-url>
cd rumoBrasil/backend
```

2. **Instale as dependências**
```bash
composer install
```

3. **Configure o .env**
```bash
cp .env.example .env
php artisan key:generate
```

4. **Configure o banco de dados no .env**

```env
DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=yourDatabaseName
DB_USERNAME=yourUserName
DB_PASSWORD=yourPassword
```

5. **Execute as migrations**
```bash
php artisan migrate
```

6. **Execute os seeders (opcional)**
```bash
php artisan db:seed
```

7. **Inicie o servidor**
```bash
php artisan serve
```

## 📚 Documentação da API

### Importar Coleção no Insomnia/Postman

Para facilitar os testes, você pode importar todas as rotas da API:

**Insomnia:**
1. Abra o Insomnia
2. Clique em `Application` > `Preferences` > `Data` > `Import Data`
3. Selecione `From File`
4. Escolha o arquivo `insomnia-collection.json` na raiz do projeto
5. Configure a variável `token` após fazer login

**Postman:**
1. Abra o Postman
2. Clique em `Import`
3. Selecione o arquivo `insomnia-collection.json`
4. Configure a variável `token` após fazer login

### Base URL
```
http://localhost:8082/api
```

### Variáveis de Ambiente
```
base_url: http://localhost:8082
token: (copie o token após o login)
```

### Códigos de Status HTTP

- `200` - Sucesso
- `201` - Criado com sucesso
- `401` - Não autenticado
- `403` - Não autorizado (não é admin)
- `422` - Erro de validação / Saldo insuficiente
- `404` - Recurso não encontrado

### Regras de Negócio

1. **Saldo Inicial**: Clientes iniciam com saldo zero
2. **Validação de Débito**: Não é permitido débito superior ao saldo disponível
3. **Transações Atômicas**: Todas as transações são processadas de forma atômica (usando database transactions)
4. **Histórico Completo**: Todas as transações registram o saldo antes e depois
5. **Soft Delete**: Clientes são deletados com soft delete (mantendo histórico)
6. **Acesso Administrativo**: Apenas administradores podem acessar a API


## 👋 Testes

O sistema possui uma suíte completa de testes com alta cobertura.

### Executar Todos os Testes
```bash
./vendor/bin/sail artisan test
```

ou sem Docker:
```bash
php artisan test
```

### Executar Testes com Cobertura
```bash
./vendor/bin/sail artisan test --coverage
```

## 📝 Credenciais Padrão (Seeders)

**Administrador:**
- Email: admin@example.com
- Password: password

**Usuário Regular (para testes):**
- Email: user@example.com
- Password: password

## 🔒 Segurança

- Autenticação via Laravel Sanctum (tokens)
- Middleware de verificação de admin
- Validação de todos os inputs
- Proteção contra SQL Injection (Eloquent ORM)
- Hash de senhas (bcrypt)
- Rate limiting nas rotas de API

## 🛠️ Tecnologias Utilizadas

- **Laravel 12** - Framework PHP
- **MySQL 8.0** - Banco de dados
- **Laravel Sanctum** - Autenticação de API
- **PHPUnit** - Framework de testes
- **Laravel Sail** - Ambiente Docker
- **Eloquent ORM** - Mapeamento objeto-relacional

## 📄 Licença

Este projeto é de código aberto e está disponível sob a licença MIT.
