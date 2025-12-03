# 🔧 Solução Rápida - Erro CORS

## ⚠️ Erro: "Access-Control-Allow-Origin header is present"

### ✅ Solução Rápida

**1. Reinicie o backend (IMPORTANTE!):**
```bash
cd backend
# Pare o servidor (Ctrl+C)
npm run dev
```

**2. Verifique se o backend está rodando:**
Abra no navegador: `http://localhost:3000/health`
Deve retornar: `{"status":"OK",...}`

**3. Teste o CORS:**
```bash
cd backend
npm run test:cors
```

---

## 🔍 Verificações

### Backend está rodando?
```bash
# No terminal do backend, você deve ver:
🚀 Server running on port 3000
✅ Database connected successfully
```

### Verificar CORS no navegador:
1. Abra DevTools (F12)
2. Aba **Network**
3. Tente fazer login
4. Clique na requisição `login` que falhou
5. Veja a aba **Headers**:
   - **Request Headers** → deve ter `Origin: http://localhost:3001`
   - **Response Headers** → deve ter `Access-Control-Allow-Origin: http://localhost:3001`

---

## 🐛 Problemas Comuns

### 1. Backend não está rodando
**Sintoma:** Erro "Failed to fetch" ou "net::ERR_FAILED"

**Solução:**
```bash
cd backend
npm run dev
```

### 2. Backend rodando em porta diferente
**Sintoma:** Erro de conexão

**Solução:**
- Verifique a porta no console do backend
- Atualize `API_BASE_URL` em `frontend/src/services/api.ts` se necessário

### 3. CORS ainda bloqueando
**Sintoma:** Erro "Access-Control-Allow-Origin"

**Solução:**
1. **Limpe o cache do navegador** (Ctrl+Shift+Delete)
2. **Reinicie o backend** (muito importante!)
3. Se usar porta diferente, adicione no `.env`:
   ```
   CORS_ORIGIN=http://localhost:3001,http://localhost:3002
   ```

### 4. Variável de ambiente não carregada
**Sintoma:** CORS não funciona mesmo após reiniciar

**Solução:**
```bash
cd backend
# Verifique se existe .env
ls -la .env

# Se não existir, crie:
cp env.example .env

# Verifique NODE_ENV
echo $NODE_ENV  # Linux/Mac
# ou
echo %NODE_ENV%  # Windows
```

---

## 📝 Configuração Atual

A configuração CORS atual:
- ✅ Aceita qualquer porta do `localhost` em desenvolvimento
- ✅ Aceita requisições de `127.0.0.1`
- ✅ Trata automaticamente requisições OPTIONS (preflight)
- ✅ Permite métodos: GET, POST, PUT, DELETE, PATCH, OPTIONS
- ✅ Permite headers: Content-Type, Authorization, X-Requested-With, Accept, Origin

---

## 🧪 Teste Manual

### Via cURL:
```bash
# Teste OPTIONS (preflight)
curl -X OPTIONS http://localhost:3000/api/auth/login \
  -H "Origin: http://localhost:3001" \
  -H "Access-Control-Request-Method: POST" \
  -v

# Deve retornar headers com Access-Control-Allow-Origin
```

### Via Navegador Console:
```javascript
// No console do navegador (F12)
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

---

## ✅ Checklist Final

Antes de reportar erro, verifique:

- [ ] Backend está rodando (`http://localhost:3000/health` responde)
- [ ] Backend foi reiniciado após as mudanças
- [ ] Navegador não está em cache (Ctrl+Shift+R para hard refresh)
- [ ] Porta do frontend está sendo aceita (3001, 3002, 5173)
- [ ] Não há firewall bloqueando conexão localhost
- [ ] NODE_ENV está como 'development' ou não definido

---

## 📞 Se ainda não funcionar

1. Execute o diagnóstico:
   ```bash
   cd backend
   npm run diagnose
   ```

2. Execute o teste de CORS:
   ```bash
   cd backend
   npm run test:cors
   ```

3. Verifique os logs do backend ao tentar fazer login
4. Verifique o console do navegador (F12) para erros específicos

---

**Última atualização:** Após correções de CORS e ordem de middlewares






















