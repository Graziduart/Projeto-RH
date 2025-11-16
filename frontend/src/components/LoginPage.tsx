import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<boolean>;
}

type ForgotPasswordStep = 'email' | 'security' | 'reset';

export function LoginPage({ onLogin }: LoginPageProps) {
  const [currentView, setCurrentView] = useState<'login' | 'forgot'>('login');
  const [forgotStep, setForgotStep] = useState<ForgotPasswordStep>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Estados para recuperação de senha
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [sessionToken, setSessionToken] = useState('');
  const [perguntaAtual, setPerguntaAtual] = useState<{ tipo: string; pergunta: string; placeholder: string } | null>(null);
  const [respostaSeguranca, setRespostaSeguranca] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar campos preenchidos
    if (!email || !password) {
      alert('Por favor, preencha todos os campos.');
      return;
    }
    
    const success = await onLogin(email, password);
    
    if (!success) {
      alert('Credenciais inválidas. Tente novamente.');
    }
  };

  const handleForgotPasswordStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const { authApi } = await import('../services/api');
      const response = await authApi.forgotPassword(recoveryEmail);
      
      if (response.success && response.data) {
        setSessionToken(response.data.sessionToken);
        setPerguntaAtual(response.data.perguntaAtual);
        setForgotStep('security');
      } else {
        alert(response.error || 'Erro ao iniciar recuperação de senha');
      }
    } catch (error) {
      console.error('Erro ao iniciar recuperação:', error);
      alert('Erro ao iniciar recuperação de senha. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPasswordStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!respostaSeguranca) {
      alert('Por favor, responda a pergunta de segurança.');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const { authApi } = await import('../services/api');
      const response = await authApi.validateSecurityAnswer(
        sessionToken,
        perguntaAtual?.tipo as 'cpf' | 'dataNascimento',
        respostaSeguranca
      );
      
      if (response.success && response.data) {
        setResetToken(response.data.resetToken);
        setForgotStep('reset');
      } else {
        alert(response.error || 'Resposta incorreta. Tente novamente.');
      }
    } catch (error) {
      console.error('Erro ao validar resposta:', error);
      alert('Resposta incorreta. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPasswordStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!novaSenha || !confirmarSenha) {
      alert('Por favor, preencha todos os campos.');
      return;
    }
    
    if (novaSenha.length < 6) {
      alert('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    
    if (novaSenha !== confirmarSenha) {
      alert('As senhas não coincidem.');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const { authApi } = await import('../services/api');
      const response = await authApi.resetPassword(resetToken, novaSenha);
      
      if (response.success) {
        alert('Senha redefinida com sucesso! Você pode fazer login agora.');
        // Resetar estados e voltar ao login
        setCurrentView('login');
        setForgotStep('email');
        setRecoveryEmail('');
        setRespostaSeguranca('');
        setNovaSenha('');
        setConfirmarSenha('');
        setSessionToken('');
        setResetToken('');
        setPerguntaAtual(null);
      } else {
        alert(response.error || 'Erro ao redefinir senha.');
      }
    } catch (error) {
      console.error('Erro ao redefinir senha:', error);
      alert('Erro ao redefinir senha. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  // Função para formatar CPF
  const formatCPF = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    const limitedNumbers = numbers.slice(0, 11);
    
    if (limitedNumbers.length <= 3) {
      return limitedNumbers;
    } else if (limitedNumbers.length <= 6) {
      return `${limitedNumbers.slice(0, 3)}.${limitedNumbers.slice(3)}`;
    } else if (limitedNumbers.length <= 9) {
      return `${limitedNumbers.slice(0, 3)}.${limitedNumbers.slice(3, 6)}.${limitedNumbers.slice(6)}`;
    } else {
      return `${limitedNumbers.slice(0, 3)}.${limitedNumbers.slice(3, 6)}.${limitedNumbers.slice(6, 9)}-${limitedNumbers.slice(9, 11)}`;
    }
  };

  const handleRespostaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (perguntaAtual?.tipo === 'cpf') {
      const formatted = formatCPF(e.target.value);
      setRespostaSeguranca(formatted);
    } else {
      setRespostaSeguranca(e.target.value);
    }
  };


  if (currentView === 'forgot') {
    // Etapa 1: Email
    if (forgotStep === 'email') {
      return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-[#0D1B2A]">Recuperar Senha</CardTitle>
              <CardDescription>
                Digite seu email para iniciar a recuperação
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleForgotPasswordStep1} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="recovery-email">Email</Label>
                  <Input
                    id="recovery-email"
                    type="email"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="seu@email.com"
                    required
                    disabled={isLoading}
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full bg-[#0D1B2A] hover:bg-[#1a2837] text-white"
                  disabled={isLoading}
                >
                  {isLoading ? 'Verificando...' : 'Continuar'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setCurrentView('login');
                    setForgotStep('email');
                    setRecoveryEmail('');
                  }}
                  disabled={isLoading}
                >
                  Voltar ao Login
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      );
    }

    // Etapa 2: Pergunta de Segurança
    if (forgotStep === 'security') {
      return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-[#0D1B2A]">Verificação de Segurança</CardTitle>
              <CardDescription>
                Responda a pergunta de segurança para continuar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleForgotPasswordStep2} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="security-question">{perguntaAtual?.pergunta}</Label>
                  <Input
                    id="security-question"
                    type={perguntaAtual?.tipo === 'dataNascimento' ? 'date' : 'text'}
                    value={respostaSeguranca}
                    onChange={handleRespostaChange}
                    placeholder={perguntaAtual?.placeholder}
                    required
                    disabled={isLoading}
                    maxLength={perguntaAtual?.tipo === 'cpf' ? 14 : undefined}
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full bg-[#0D1B2A] hover:bg-[#1a2837] text-white"
                  disabled={isLoading}
                >
                  {isLoading ? 'Validando...' : 'Verificar'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setForgotStep('email');
                    setRespostaSeguranca('');
                  }}
                  disabled={isLoading}
                >
                  Voltar
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      );
    }

    // Etapa 3: Redefinir Senha
    if (forgotStep === 'reset') {
      return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-[#0D1B2A]">Redefinir Senha</CardTitle>
              <CardDescription>
                Digite sua nova senha
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleForgotPasswordStep3} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password">Nova Senha</Label>
                  <Input
                    id="new-password"
                    type="password"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    placeholder="Digite sua nova senha"
                    required
                    minLength={6}
                    disabled={isLoading}
                  />
                  <p className="text-xs text-gray-500">Mínimo de 6 caracteres</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirmar Senha</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                    placeholder="Confirme sua nova senha"
                    required
                    minLength={6}
                    disabled={isLoading}
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full bg-[#0D1B2A] hover:bg-[#1a2837] text-white"
                  disabled={isLoading}
                >
                  {isLoading ? 'Redefinindo...' : 'Redefinir Senha'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setForgotStep('security');
                    setNovaSenha('');
                    setConfirmarSenha('');
                  }}
                  disabled={isLoading}
                >
                  Voltar
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      );
    }
  }


  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo/Title */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#0D1B2A]">Insight-RH</h1>
          <p className="text-gray-600 mt-2">Sistema de Gestão de Recursos Humanos</p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Fazer Login</CardTitle>
            <CardDescription>
              Entre com suas credenciais para acessar o sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Usuário</Label>
                <Input
                  id="username"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Digite seu usuário"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  required
                />
              </div>
              <Button type="submit" className="w-full bg-[#0D1B2A] hover:bg-[#1a2837] text-white">
                Entrar
              </Button>
              <div className="text-center">
                <button
                  type="button"
                  className="text-sm text-slate-600 hover:text-slate-800 underline"
                  onClick={() => setCurrentView('forgot')}
                >
                  Esqueci minha senha
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}