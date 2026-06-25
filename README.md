# SunHost Floripa

Plataforma de hospedagens focada em Florianópolis (SC), inspirada no Airbnb, com sistema de **Pontos Cívicos** que recompensa usuários por ações dentro da plataforma.

> Projeto Acadêmico — React + Express + PostgreSQL

---

## Tecnologias Utilizadas

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 19, TypeScript, Tailwind CSS 4 |
| Backend | Node.js, Express 4, TypeScript |
| Banco de Dados | PostgreSQL (via `pg`) |
| Autenticação | JWT (`jsonwebtoken`) + bcrypt (`bcryptjs`) |
| Roteamento Frontend | Wouter |
| Build Tool | Vite 7 |
| Execução Backend | tsx (TypeScript direto) |
| HTTP Client | Axios |

---

## Bibliotecas Principais

- `pg` — conexão com PostgreSQL
- `bcryptjs` — hash de senhas
- `jsonwebtoken` — tokens JWT
- `nanoid` — geração de IDs únicos
- `dotenv` — variáveis de ambiente
- `cors` — Cross-Origin Resource Sharing
- `lucide-react` — ícones
- `wouter` — roteamento leve no React
- `axios` — requisições HTTP

---

## Estrutura de Pastas

```
sunhost-floripa/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── modals/
│   │   │   │   ├── LoginModal.tsx      ← Login conectado à API real
│   │   │   │   ├── SignupModal.tsx     ← Cadastro conectado à API real
│   │   │   │   └── AddAccommodationModal.tsx
│   │   │   ├── Header.tsx             ← Com estado de autenticação
│   │   │   ├── AccommodationCard.tsx
│   │   │   └── CivicPointsCard.jsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx        ← Estado global de auth com JWT
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   ├── Accommodations.tsx
│   │   │   ├── CivicPoints.tsx        ← Corrigido (path da API)
│   │   │   ├── AdminPanel.tsx         ← Painel administrativo
│   │   │   └── NotFound.tsx
│   │   ├── App.tsx                    ← Rotas + AuthProvider
│   │   └── main.tsx
│   └── index.html
├── server/
│   ├── middleware/
│   │   └── auth.ts                    ← JWT middleware + admin guard
│   ├── routes/
│   │   ├── auth.ts                    ← Register, Login, Me, Profile
│   │   ├── accommodations.ts          ← CRUD + owner_id + filtros
│   │   ├── bookings.ts                ← Criar e listar reservas
│   │   ├── civicPoints.ts             ← Saldo, histórico, resgatar
│   │   ├── social.ts                  ← Reviews + Favorites
│   │   └── admin.ts                   ← Stats, users, accommodations
│   ├── db.ts                          ← Pool + initializeDatabase (6 tabelas)
│   └── index.ts                       ← Express app + health check
├── .env                               ← Variáveis de ambiente
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Banco de Dados — Tabelas

| Tabela | Descrição |
|--------|-----------|
| `users` | Usuários (id, name, email, password hash, avatar, role) |
| `accommodations` | Hospedagens com owner_id referenciando users |
| `bookings` | Reservas com check_in, check_out, total_price |
| `reviews` | Avaliações (1-5) com atualização automática do rating |
| `favorites` | Favoritos com constraint UNIQUE(user_id, accommodation_id) |
| `civic_points_transactions` | Histórico de pontos earned/redeemed por usuário |

---

## API — Endpoints

### Autenticação
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/register` | Cadastrar usuário |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Perfil do usuário logado (🔒) |
| PUT | `/api/auth/profile` | Atualizar perfil (🔒) |

### Acomodações
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/accommodations` | Listar (com ?search= ?minPrice= ?maxPrice=) |
| GET | `/api/accommodations/:id` | Detalhes |
| POST | `/api/accommodations` | Criar (🔒) |
| PUT | `/api/accommodations/:id` | Editar (🔒 dono ou admin) |
| DELETE | `/api/accommodations/:id` | Excluir (🔒 dono ou admin) |

### Reservas
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/bookings` | Minhas reservas (🔒) |
| POST | `/api/bookings` | Criar reserva (🔒) |

### Pontos Cívicos
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/civic-points/balance` | Saldo (🔒) |
| GET | `/api/civic-points/history` | Histórico (🔒) |
| POST | `/api/civic-points/redeem` | Resgatar pontos (🔒) |

### Avaliações e Favoritos
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/reviews/:accommodationId` | Avaliações de uma acomodação |
| POST | `/api/reviews` | Criar avaliação (🔒) |
| GET | `/api/favorites` | Meus favoritos (🔒) |
| POST | `/api/favorites` | Adicionar favorito (🔒) |
| DELETE | `/api/favorites/:accommodationId` | Remover favorito (🔒) |

### Admin (🔒 apenas admin)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/admin/stats` | Estatísticas gerais |
| GET | `/api/admin/users` | Todos os usuários |
| GET | `/api/admin/accommodations` | Todas as acomodações |
| DELETE | `/api/admin/accommodations/:id` | Excluir qualquer acomodação |
| PATCH | `/api/admin/accommodations/:id/approve` | Aprovar/desaprovar |

🔒 = Requer token JWT no header `Authorization: Bearer <token>`

---

## Como Executar Localmente

### Pré-requisitos
- Node.js 18+
- PostgreSQL instalado e rodando

### 1. Configurar banco de dados
```sql
CREATE DATABASE sunhost_floripa;
```

### 2. Configurar variáveis de ambiente
```bash
cp .env.example .env
# Edite o .env com suas credenciais do PostgreSQL
```

### 3. Instalar dependências
```bash
npm install
```

### 4. Rodar o projeto
```bash
npm run dev
```

Isso inicia simultaneamente:
- Backend: `http://localhost:3001`
- Frontend: `http://localhost:5173`

### 5. Acessar
- Aplicação: http://localhost:5173
- API Health: http://localhost:3001/api/health

---

## Usuário Administrador

Criado automaticamente na primeira inicialização:

```
Email: admin@teste.com
Senha: 87654321
```

---

## Pontos Cívicos — Como Ganhar

| Ação | Pontos |
|------|--------|
| Cadastrar uma acomodação | +50 pts |
| Fazer uma reserva | +20 pts |
| Enviar uma avaliação | +10 pts |
| Resgatar desconto | -100 pts |

---

## Problemas Encontrados e Corrigidos

| # | Arquivo | Problema | Correção |
|---|---------|----------|----------|
| 1 | `CivicPoints.tsx` | `balanceResponse.data.data.totalPoints` — path errado | Corrigido para `balanceResponse.data.balance` |
| 2 | `db.ts` | `createdAt`/`updatedAt` sem aspas (quebra no PostgreSQL) | Adicionadas aspas duplas em todas as referências |
| 3 | `LoginModal.tsx` | Só simulava login localmente | Conectado à API real com JWT |
| 4 | `SignupModal.tsx` | Só simulava cadastro localmente | Conectado à API real com bcrypt |
| 5 | Backend | Sem autenticação JWT | Adicionado middleware `auth.ts` |
| 6 | Backend | Sem rotas de usuários | Adicionadas rotas `/api/auth/*` |
| 7 | Backend | Painel admin ausente | Criado `/api/admin/*` + `AdminPanel.tsx` |
| 8 | `db.ts` | Sem tabelas `users`, `bookings`, `reviews`, `favorites` | Adicionadas todas as 6 tabelas |
| 9 | `server/index.ts` | Health check sem verificar DB | Health check agora faz `SELECT 1` no pool |
| 10 | Documentação | Incompleta | Este README gerado |

---

## Funcionalidades Implementadas

- ✅ Cadastro e login de usuários com JWT
- ✅ Logout
- ✅ Perfil de usuário
- ✅ CRUD de acomodações com dono vinculado
- ✅ Busca e filtros de acomodações
- ✅ Reservas com cálculo de preço por noite
- ✅ Favoritos
- ✅ Avaliações com atualização de rating
- ✅ Pontos cívicos (ganhar, resgatar, histórico)
- ✅ Painel administrativo completo
- ✅ Senhas com bcrypt
- ✅ Controle de permissões (user/admin)

## Funcionalidades Pendentes (opcionais para expansão)

- ⬜ Upload real de imagens (atual usa URL externa)
- ⬜ Edição de perfil com foto via upload
- ⬜ Notificações por email
- ⬜ Paginação nas listagens
- ⬜ Calendário de disponibilidade
