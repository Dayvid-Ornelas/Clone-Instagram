/**
 * LoginScreen.js
 * Tela dedicada de login/cadastro (Firebase Auth, e-mail + senha). No cadastro
 * o campo "username" é usado como displayName do usuário.
 */
import React, { useState } from 'react';
import { auth } from './firebase.js';

export default function LoginScreen({ onClose }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isSignup = mode === 'signup';

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (isSignup) {
      auth
        .createUserWithEmailAndPassword(email, password)
        .then((cred) => cred.user.updateProfile({ displayName: username }))
        .then(() => {
          onClose();
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    } else {
      auth
        .signInWithEmailAndPassword(email, password)
        .then(() => {
          onClose();
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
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
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-mail"
            autoComplete="email"
            required
          />
          {isSignup && (
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nome de usuário"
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
