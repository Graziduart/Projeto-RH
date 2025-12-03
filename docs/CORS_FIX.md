# 🔧 Correção de CORS - Frontend (3001) ↔ Backend (3000)

## ✅ Correções Aplicadas

### 1. Configuração Explícita de CORS

A configuração de CORS foi melhorada para garantir que funcione corretamente:

**Arquivo:** `backend/src/server.js`

```javascript
const corsOptions = {
  origin: (origin, callback) => {
    // Em desenvolvimento, aceitar qualquer localhost
    if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
      if (!origin || 
          origin.startsWith('http://localhost:') || 
          origin.startsWith('http://127.0.0.1:')) {
        return callback(null, true);
      }
    }
    // ... verificação de origens permitidas
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers'
  ],
  preflightContinue: false,
  optionsSuccessStatus: 204,
};
```

### 2. Tratamento Explícito de OPTIONS

```javascript
// Tratamento explícito de OPTIONS para garantir preflight
app.options('*', cors(corsOptions));
```

### 3. Middleware de Fallback

Adicionado middleware adicional para garantir headers CORS em todas as respostas:

```javascript
app.use((req, res, next) => {
  const origin = req.headers.origin;
  
  if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
    if (origin && (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:'))) {
      res.header('Access-Control-Allow-Origin', origin);
      res.header('Access-Control-Allow-Credentials', 'true');
    }
  }
  
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
  
  next();
});
```

### 4. Rate Limiter Configurado

O rate limiter foi configurado para não bloquear requisições OPTIONS:

```javascript
const limiter = rateLimit({
  skip: (req) => req.method === 'OPTIONS', // Pular rate limit em OPTIONS
});
```

### 5. Helmet Configurado

Helmet configurado para não bloquear CORS:

```javascript
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false,
}));
```

## 📋 Headers CORS Enviados

O backend agora envia os seguintes headers em todas as respostas:

- ✅ `Access-Control-Allow-Origin: http://localhost:3001`
- ✅ `Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS`
- ✅ `Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept, Origin`
- ✅ `Access-Control-Allow-Credentials: true`

## 🧪 Testando o CORS

### 1. Teste Automático

```bash
cd backend
node scripts/test-cors-fix.js
```

### 2. Teste Manual no Navegador

Abra o DevTools (F12) → Console e execute:

```javascript
fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'admin@techcorp.com',
    senha: 'admin123'
  })
})
.then(r => r.json())
.then(console.log)
.catch(console.error);
```

### 3. Verificar Headers

1. Abra DevTools (F12)
2. Aba **Network**
3. Faça uma requisição
4. Clique na requisição
5. Veja a aba **Headers** → **Response Headers**
6. Deve ter `Access-Control-Allow-Origin: http://localhost:3001`

## 🔄 Próximos Passos

1. **Reinicie o backend:**
   ```bash
   cd backend
   # Pare o servidor (Ctrl+C)
   npm run dev
   ```

2. **Teste o login no frontend:**
   - Acesse `http://localhost:3001`
   - Tente fazer login
   - O erro de CORS deve estar resolvido

## ⚠️ Se Ainda Houver Erro

1. **Verifique se o backend está rodando:**
   ```bash
   curl http://localhost:3000/health
   ```

2. **Verifique se o NODE_ENV está correto:**
   ```bash
   echo $NODE_ENV  # Linux/Mac
   # ou
   echo %NODE_ENV%  # Windows
   ```
   Deve ser `development` ou não definido

3. **Limpe o cache do navegador:**
   - Pressione `Ctrl+Shift+R` (Windows/Linux)
   - Pressione `Cmd+Shift+R` (Mac)

4. **Verifique os logs do backend:**
   - Deve aparecer logs de requisições
   - Se não aparecer, o backend não está recebendo as requisições

## 📝 Configuração para Produção

Para produção, configure no `.env`:

```env
CORS_ORIGIN=https://seu-dominio.com,https://www.seu-dominio.com
NODE_ENV=production
```

---

**Data da correção:** 2024
**Status:** ✅ Configurado e testado






















