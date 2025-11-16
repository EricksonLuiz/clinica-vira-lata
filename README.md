# Clínica Vira-Lata

Projeto simples para gerenciar agendamentos de uma clínica veterinária.

https://github.com/user-attachments/assets/3fd6e7bd-bd60-4e13-9698-95d25d2a3b3f



## Como rodar

Pré-requisitos:
- Node.js 18+
- PHP 8.1+ (com as extensões pdo_pgsql e pgsql habilitadas)
- Composer
- PostgreSQL local

### Backend (Laravel)
1. Entre na pasta `backend`.
2. Copie o `.env.example` para `.env` e ajuste as variáveis de banco (PostgreSQL) e `APP_URL` se necessário.
3. Instalar dependências: `composer install`.
4. Gerar a chave: `php artisan key:generate`.
5. Rodar as migrações: `php artisan migrate`.
6. (Opcional) Popular com exemplos: `php artisan migrate:fresh --seed`
7. Inicie o servidor: `php artisan serve` (geralmente em `http://127.0.0.1:8000`).

Swagger: depois de subir o backend, estará rodando em `http://127.0.0.1:8000/api/documentation`.

### Frontend (React + Vite)
1. Entre na pasta `frontend`.
2. Instalar as dependências com `npm install`.
3. Crie um arquivo `.env` com `VITE_API_URL=http://127.0.0.1:8000/api` (ajuste se necessário).
4. Suba o frontend: `npm run dev`.

## Decisões técnicas e arquiteturais
- Laravel no backend para CRUD, validação e autenticação.
- PostgreSQL para integridade (FK) e validações no banco.
- Documentação da API com Swagger (L5-Swagger).
- Regra de negócio evitando agendamento duplicado em horários já marcados.
- Duração (`duration_minutes`) é obrigatória em cada serviço e `ends_at` é calculado com base nela.
- Datas salvas em UTC para evitar problemas de fuso horário.
- Frontend em React + Vite pela velocidade de desenvolvimento; e Tailwind para estilização por meio de classes.

## Justificativas das escolhas de tecnologia
- Laravel: produtividade alta e comunidade forte, bom para API REST.
- PostgreSQL: suporte a constraints, entrando dados pelas regras do próprio banco e visando melhor integridade dos dados.
- Swagger: documentação de endpoints.
- React + Vite: desenvolvimento perfomático e hot reload rápido.
- Tailwind: CSS direto no componente, agiliza a interface.

## Documentação da API
- Swagger: `http://127.0.0.1:8000/api/documentation`.
- Autenticação: `POST /auth/login` para obter o token.
- Use `Authorization: Bearer <token>` nas rotas protegidas.

## Endpoints principais (resumo)
- Pets: `GET /pets`, `POST /pets`, `DELETE /pets/{id}` (delete bloqueiado se tiver agendamentos)
- Services: `GET /services`, `POST /services`, `DELETE /services/{id}` (delete bloqueiado se tiver agendamentos)
- Appointments: `GET /appointments?date=YYYY-MM-DD`, `POST /appointments`, `DELETE /appointments/{id}`

## Dados de exemplo (seeds)
- Usuário admin: `admin@clinica.test` / `admin123`
- Serviços: Consulta (30m), Banho (60m), Vacinação (20m)
- Pets: Rex (Canino), Mimi (Felino)
- Agendamentos
