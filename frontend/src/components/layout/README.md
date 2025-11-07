# Layout Components

Esta pasta contém componentes reutilizáveis para layout da aplicação.

## Componentes Disponíveis

### 1. MainLayout
Componente principal que combina Sidebar, Navbar e Footer.

```tsx
import { MainLayout } from './layout';

<MainLayout
  onLogout={handleLogout}
  pageTitle="Dashboard"
  showNavbar={true}
  showFooter={false}
  showSidebar={true}
>
  {children}
</MainLayout>
```

### 2. Navbar
Barra de navegação superior com busca, notificações e menu do usuário.

```tsx
import { Navbar } from './layout';

<Navbar
  title="Dashboard"
  showSearch={true}
  showNotifications={true}
  showUserMenu={true}
  onSearch={(query) => console.log(query)}
  onNotificationClick={() => console.log('Notification clicked')}
  onUserMenuClick={() => console.log('User menu clicked')}
/>
```

### 3. Sidebar
Barra lateral com menu de navegação e informações do usuário.

```tsx
import { Sidebar } from './layout';

<Sidebar
  onLogout={handleLogout}
  companyName="Insight-RH"
  companyDescription="Sistema de Gestão"
  showLogo={true}
  showUserInfo={true}
  userName="Admin"
  userRole="Administrador"
/>
```

### 4. Footer
Rodapé da aplicação com links e informações da empresa.

```tsx
import { Footer } from './layout';

<Footer
  showSocialLinks={true}
  showCopyright={true}
  companyName="Insight-RH"
  year={2024}
/>
```

## CSS Classes Utilitárias

### Layout
- `.main-layout` - Layout principal
- `.sidebar` - Estilo da sidebar
- `.navbar` - Estilo da navbar
- `.footer` - Estilo do footer

### Utilitários
- `.card` - Estilo de card
- `.btn` - Estilo de botão
- `.form-*` - Estilos de formulário
- `.table` - Estilos de tabela
- `.badge` - Estilos de badge
- `.alert` - Estilos de alerta

## Exemplo de Uso Completo

```tsx
import { MainLayout } from './components/layout';

function App() {
  const handleLogout = () => {
    // Lógica de logout
  };

  return (
    <MainLayout
      onLogout={handleLogout}
      pageTitle="Minha Página"
      showNavbar={true}
      showFooter={true}
      showSidebar={true}
      sidebarProps={{
        companyName: "Minha Empresa",
        userName: "João Silva",
        userRole: "Gerente"
      }}
      navbarProps={{
        showSearch: true,
        onSearch: (query) => console.log('Busca:', query)
      }}
      footerProps={{
        companyName: "Minha Empresa",
        year: 2024
      }}
    >
      <div className="card">
        <h2 className="card-title">Conteúdo da Página</h2>
        <p className="card-content">Seu conteúdo aqui...</p>
      </div>
    </MainLayout>
  );
}
```
