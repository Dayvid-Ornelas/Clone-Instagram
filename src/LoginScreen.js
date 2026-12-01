/**
 * LoginScreen.js
 * Tela de login/cadastro baseada no Firestore (coleção `usuarios`), sem
 * Firebase Auth. O login aceita nome de usuário OU e-mail + senha; o cadastro
 * cria o documento do usuário com a senha em hash SHA-256.
 */
import React, { useState } from 'react';
import { login, signup } from './userStore.js';

export default function LoginScreen({ onClose, onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isSignup = mode === 'signup';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let user;
      if (isSignup) {
        user = await signup(username, email, password);
      } else {
        user = await login(identifier, password);
      }
      onLogin(user.username);
      onClose();
    } catch (err) {
      setError(err.message || 'Algo deu errado.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth" role="dialog" aria-label="Entrar no Instagram">
      <button type="button" className="auth__close" onClick={onClose} aria-label="Fechar">
        ×
      </button>

      <div className="auth__card">
        <h1 className="auth__logo">Instagram</h1>
        <p className="auth__subtitle">
          {isSignup ? 'Cadastre-se para ver fotos dos seus amigos.' : 'Entre para ver as novidades.'}
        </p>

        <form className="auth__form" onSubmit={handleSubmit}>
          {isSignup ? (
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
          ) : (
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Nome de usuário ou e-mail"
              autoComplete="username"
              required
            />
          )}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Senha"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            required
          />

          <button type="submit" className="auth__submit" disabled={loading}>
            {loading ? 'Aguarde...' : isSignup ? 'Cadastrar' : 'Entrar'}
          </button>
        </form>

        {error && <p className="auth__error">{error}</p>}

        <div className="auth__switch">
          {isSignup ? (
            <>
              Tem uma conta?{' '}
              <button type="button" onClick={() => { setMode('login'); setError(''); }}>
                Entre
              </button>
            </>
          ) : (
            <>
              Não tem uma conta?{' '}
              <button type="button" onClick={() => { setMode('signup'); setError(''); }}>
                Cadastre-se
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}