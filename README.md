# 🍕 Pizzaria Sabor Supremo - Plataforma de Delivery Online

Uma plataforma completa e moderna de delivery de pizzas construída com **React 19**, **Tailwind CSS 4**, **Node.js/Express**, **tRPC** e **MySQL**. Sistema robusto com autenticação segura, carrinho de compras, checkout, painel administrativo e muito mais.

![Status](https://img.shields.io/badge/status-ativo-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![Node](https://img.shields.io/badge/node-22.13.0-green)
![React](https://img.shields.io/badge/react-19.2.1-blue)

## ✨ Funcionalidades Principais

### 🏠 Para Clientes
- **Home atrativa** com hero banner, pizzas em destaque e avaliações reais
- **Cardápio interativo** com 12+ pizzas, busca e filtros por categoria
- **Carrinho persistente** com drawer lateral, edição de quantidades
- **Checkout completo** com endereço, CEP e 3 formas de pagamento (PIX, Cartão, Dinheiro)
- **Histórico de pedidos** com acompanhamento em tempo real (Aguardando → Confirmado → Em Preparo → Saiu para Entrega → Entregue)
- **Autenticação segura** com JWT e OAuth Manus
- **Botão WhatsApp flutuante** para contato direto

### 👨‍💼 Para Administradores
- **Dashboard** com estatísticas (total de pizzas, pedidos, receita)
- **Gerenciamento de pizzas** (CRUD completo com imagens, preços por tamanho)
- **Gestão de pedidos** com atualização de status em tempo real
- **Listagem de usuários** cadastrados na plataforma
- **Controle de acesso** baseado em roles (admin/user)

### 🎨 Design & UX
- **Paleta de cores** vermelho vibrante, preto profundo e branco puro
- **Totalmente responsivo** (mobile-first, desktop-optimized)
- **Animações suaves** com Framer Motion
- **Ícones modernos** com Lucide React
- **Componentes reutilizáveis** com shadcn/ui

## 🛠️ Stack Tecnológico

### Frontend
- **React 19** - UI library
- **Tailwind CSS 4** - Utility-first CSS
- **tRPC** - Type-safe API calls
- **Wouter** - Lightweight router
- **Framer Motion** - Animations
- **React Hook Form** - Form management
- **Zod** - Schema validation

### Backend
- **Node.js 22** - Runtime
- **Express 4** - Web framework
- **tRPC 11** - RPC framework
- **Drizzle ORM** - Database ORM
- **MySQL 2** - Database driver

### Banco de Dados
- **MySQL** com Drizzle ORM
- **Tabelas**: users, pizzas, orders, order_items, reviews
- **Migrations** automáticas com Drizzle Kit

### Autenticação
- **Manus OAuth** - Login seguro
- **JWT** - Session management
- **Cookies** - Session persistence

## 📦 Instalação & Setup

### Pré-requisitos
- Node.js 22+
- pnpm (ou npm/yarn)
- MySQL 8+

### Passos

1. **Clone o repositório**
```bash
git clone https://github.com/gamesmunrha/pizzaria-sabor-supremo.git
cd pizzaria-sabor-supremo
```

2. **Instale as dependências**
```bash
pnpm install
```

3. **Configure as variáveis de ambiente**
Crie um arquivo `.env` na raiz do projeto:
```env
DATABASE_URL=mysql://usuario:senha@localhost:3306/pizzaria_db
JWT_SECRET=sua_chave_secreta_aqui
VITE_APP_ID=seu_app_id_oauth
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im
```

4. **Configure o banco de dados**
```bash
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

5. **Inicie o servidor de desenvolvimento**
```bash
pnpm dev
```

O site estará disponível em `http://localhost:3000`

## 📁 Estrutura do Projeto

```
pizzaria-sabor-supremo/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── pages/         # Páginas (Home, Cardápio, Checkout, Admin, etc)
│   │   ├── components/    # Componentes reutilizáveis
│   │   ├── contexts/      # Context API (Cart, Theme)
│   │   ├── lib/           # Utilities (tRPC client)
│   │   ├── App.tsx        # Router principal
│   │   └── index.css      # Estilos globais
│   └── index.html         # HTML template
├── server/                 # Backend Node.js
│   ├── routers.ts         # tRPC procedures (pizza, order, user, review)
│   ├── db.ts              # Database helpers
│   ├── _core/             # Framework internals
│   └── *.test.ts          # Testes vitest
├── drizzle/               # ORM & Migrations
│   ├── schema.ts          # Definição das tabelas
│   └── migrations/        # SQL migrations
├── shared/                # Código compartilhado
└── package.json           # Dependências
```

## 🚀 Uso

### Como Cliente
1. Acesse a Home e veja as pizzas em destaque
2. Clique em "Ver Cardápio" para explorar todas as pizzas
3. Selecione o tamanho (P/M/G) e clique "Adicionar ao Carrinho"
4. Abra o carrinho (ícone no navbar) e revise seu pedido
5. Clique "Finalizar Pedido" para ir ao checkout
6. Faça login/cadastro (via OAuth Manus)
7. Preencha seu endereço de entrega
8. Escolha a forma de pagamento e confirme
9. Acompanhe seu pedido em "Meus Pedidos"

### Como Administrador
1. Faça login com uma conta de admin
2. Clique em "Admin" no navbar
3. **Dashboard**: Veja estatísticas gerais
4. **Pizzas**: Crie, edite ou remova pizzas do cardápio
5. **Pedidos**: Veja todos os pedidos e atualize seus status
6. **Usuários**: Consulte a lista de clientes cadastrados

## 🧪 Testes

Execute os testes unitários com:
```bash
pnpm test
```

Testes incluem:
- ✅ Autenticação (login, logout, me)
- ✅ Controle de acesso (admin-only procedures)
- ✅ Procedimentos protegidos (requer autenticação)
- ✅ Validação de inputs (comentários, ratings, IDs)

**Status**: 15/15 testes passando ✨

## 📊 Banco de Dados

### Tabelas Principais

**users**
- id, openId, name, email, phone, role (admin/user), timestamps

**pizzas**
- id, name, description, imageUrl, category, priceSmall/Medium/Large, isAvailable, isFeatured, sortOrder

**orders**
- id, userId, status, total, deliveryFee, paymentMethod, paymentStatus, addressStreet, addressNumber, addressComplement, addressNeighborhood, addressCity, addressState, addressZip, notes, timestamps

**order_items**
- id, orderId, pizzaId, pizzaName, pizzaImageUrl, size, quantity, unitPrice, subtotal

**reviews**
- id, userId, userName, rating, comment, isApproved, createdAt

## 🔐 Segurança

- ✅ Senhas criptografadas com bcrypt
- ✅ Autenticação OAuth segura
- ✅ JWT tokens com expiração
- ✅ Validação de inputs com Zod
- ✅ CORS configurado
- ✅ SQL Injection prevention (Drizzle ORM)
- ✅ Role-based access control (RBAC)

## 🎯 Próximas Melhorias

- [ ] Integração com Stripe para pagamentos reais
- [ ] Notificações em tempo real (WebSocket)
- [ ] Perfil de cliente com endereços salvos
- [ ] Sistema de cupons/promoções
- [ ] Relatórios de vendas avançados
- [ ] Integração com APIs de delivery (Loggi, Uber Eats)
- [ ] App mobile nativo (React Native)
- [ ] Análise de dados com gráficos (Recharts)

## 📝 Dados de Exemplo

O banco vem pré-populado com:
- **12 pizzas** (Margherita, Calabresa, Frango com Catupiry, Quatro Queijos, etc)
- **3 avaliações** de clientes reais
- **Categorias**: Tradicional, Especial, Premium, Vegana

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:
1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a MIT License - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 👨‍💻 Autor

Desenvolvido com ❤️ para a Pizzaria Sabor Supremo

- **GitHub**: [@gamesmunrha](https://github.com/gamesmunrha)
- **Email**: gamesmunrha@gmail.com

## 📞 Suporte

Para dúvidas ou sugestões, abra uma [Issue](https://github.com/gamesmunrha/pizzaria-sabor-supremo/issues) no repositório.

---

**Feito com React, Tailwind CSS e muito ❤️ para os amantes de pizza!** 🍕
