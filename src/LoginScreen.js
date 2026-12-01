/**
 * LoginScreen.js
 * Tela de login / cadastro / recuperação baseada no Firestore (coleção
 * `usuarios`), sem Firebase Auth. O login aceita nome de usuário OU e-mail;
 * o cadastro cria o documento; e "Esqueceu a senha?" redefine a senha antes
 * de entrar (útil quando não se lembra a senha antiga).
 */
import React, { useState } from 'react';
import { login, signup, setPassword } from './userStore.js';

/** Ícone de olho (mostrar/ocultar senha). */
function EyeIcon({ open }) {
  return open ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

/** Campo de senha com botão de mostrar/ocultar. */
function PasswordField({ value, onChange, placeholder, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="auth__field">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
      />
      <button
        type="button"
        className="auth__eye"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
        title={show ? 'Ocultar senha' : 'Mostrar senha'}
      >
        <EyeIcon open={show} />
      </button>
    </div>
  );
}

export default function LoginScreen({ onClose, onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'reset'
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function clearSecrets() {
    setError('');
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  function switchMode(next) {
    clearSecrets();
    setMode(next);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (mode === 'reset') {
      if (!newPassword || !confirmPassword) {
        setError('Preencha os dois campos de senha.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('As senhas não coincidem.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const user = await signup(username, email, password);
        onLogin(user.username);
        onClose();
      } else if (mode === 'reset') {
        await setPassword(identifier, newPassword);
        setPassword(newPassword);
        setNewPassword('');
        setConfirmPassword('');
        setMode('login');
        window.alert('Senha alterada! Agora é só entrar.');
      } else {
        const user = await login(identifier, password);
        onLogin(user.username);
        onClose();
      }
    } catch (err) {
      setError(err && err.message ? err.message : 'Algo deu errado. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  const subtitle =
    mode === 'signup'
      ? 'Cadastre-se para ver fotos dos seus amigos.'
      : mode === 'reset'
      ? 'Defina uma nova senha para a sua conta.'
      : 'Entre para ver as novidades.';

  return (
    <div className="auth" role="dialog" aria-label="Entrar no Instagram">
      <button type="button" className="auth__close" onClick={onClose} aria-label="Fechar">
        ×
      </button>

      <div className="auth__card">
        <h1 className="auth__logo">Instagram</h1>
        <p className="auth__subtitle">{subtitle}</p>

        <form className="auth__form" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nome de usuário"
                autoComplete="username"
                required
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-mail"
                autoComplete="email"
                required
              />
            </>
          )}

          {mode === 'reset' ? (
            <>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Nome de usuário ou e-mail"
                autoComplete="username"
                required
              />
              <PasswordField
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nova senha"
                autoComplete="new-password"
              />
              <PasswordField
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirmar nova senha"
                autoComplete="new-password"
              />
            </>
          ) : (
            <>
              {mode === 'login' && (
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Nome de usuário ou e-mail"
                  autoComplete="username"
                  required
                />
              )}
              <PasswordField
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Senha"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              />
            </>
          )}

          <button type="submit" className="auth__submit" disabled={loading}>
            {loading ? 'Aguarde...' : mode === 'signup' ? 'Cadastrar' : mode === 'reset' ? 'Salvar nova senha' : 'Entrar'}
          </button>
        </form>

        {error && <p className="auth__error">{error}</p>}

        <div className="auth__switch">
          {mode === 'login' && (
            <>
              <button type="button" className="auth__link" onClick={() => switchMode('reset')}>
                Esqueceu a senha?
              </button>
              <span className="auth__sep">•</span>
              Não tem uma conta?{' '}
              <button type="button" onClick={() => switchMode('signup')}>
                Cadastre-se
              </button>
            </>
          )}
          {mode === 'signup' && (
            <>
              Já tem uma conta?{' '}
              <button type="button" onClick={() => switchMode('login')}>
                Entre
              </button>
            </>
          )}
          {mode === 'reset' && (
            <>
              Lembrou a senha?{' '}
              <button type="button" onClick={() => switchMode('login')}>
                Voltar ao login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
