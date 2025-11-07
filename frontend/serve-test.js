const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/test-login.html') {
    const filePath = path.join(__dirname, 'test-login.html');
    
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Arquivo não encontrado');
        return;
      }
      
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(data);
    });
  } else {
    res.writeHead(404);
    res.end('Página não encontrada');
  }
});

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`🌐 Servidor de teste rodando em http://localhost:${PORT}`);
  console.log(`📄 Acesse: http://localhost:${PORT}/test-login.html`);
  console.log(`🔐 Teste o login com: admin@techcorp.com / admin123`);
});

