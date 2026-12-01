/**
 * Header.js
 * Cabeçalho no estilo Instagram: logotipo à esquerda, ícones de curtidas e
 * mensagens, e o avatar do usuário à direita. Clicar no avatar abre a tela de
 * login (ou, se já logado, um menu com o usuário, upload e logout).
 */
import React, { useState } from 'react';
import Avatar from './Avatar.js';

function InstagramWordmark() {
  return (
    <svg className="header__wordmark" viewBox="0 0 132 34" role="img" aria-label="Instagram">
      <text
        x="0"
        y="26"
        fontFamily="'Segoe Script','Brush Script MT','Grand Hotel',cursive"
        fontSize="30"
        fontStyle="italic"
        fontWeight="700"
        fill="#262626"
      >
        Instagram
      </text>
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path
        d="M12 21s-6.7-4.35-9.33-8.02C1.06 10.75 2.1 7.5 5.03 6.5c1.9-.65 3.8.06 4.97 1.6 1.17-1.54 3.07-2.25 4.97-1.6 2.93 1 3.97 4.25 2.36 6.48C18.7 16.65 12 21 12 21z"
        fill="none"
        stroke="#262626"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function MessageIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path
        d="M21 4.5v10a1.5 1.5 0 0 1-1.5 1.5H8l-4 3.5V4.5A1.5 1.5 0 0 1 5.5 3h14A1.5 1.5 0 0 1 21 4.5z"
        fill="none"
        stroke="#262626"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Header({ user, onLoginClick, onLogout, onUpload, onChangePassword }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function handleAvatarClick() {
    if (user) {
      setMenuOpen((open) => !open);
    } else {
      onLoginClick();
    }
  }

  return (
    <header className="header">
      <div className="header__inner">
        <a
          className="header__logo"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <InstagramWordmark />
        </a>

        <div className="header__actions">
          <button type="button" className="header__icon" aria-label="Curtidas">
            <HeartIcon />
          </button>
          <button type="button" className="header__icon" aria-label="Mensagens">
            <MessageIcon />
          </button>

          <div className="header__profile">
            <Avatar
              username={user || 'Entrar'}
              size={32}
              ring={Boolean(user)}
              onClick={handleAvatarClick}
              label={user ? `Perfil de ${user}` : 'Entrar'}
            />

            {menuOpen && user && (
              <div className="userMenu" role="menu">
                <div className="userMenu__greeting">
                  Olá, <b>{user}</b>
                </div>
                <button
                  type="button"
                  className="userMenu__item"
                  onClick={() => {
                    setMenuOpen(false);
                    onUpload();
                  }}
                >
                  Publicar
                </button>
                <button
                  type="button"
                  className="userMenu__item"
                  onClick={() => {
                    setMenuOpen(false);
                    onChangePassword();
                  }}
                >
                  Alterar senha
                </button>
                <button
                  type="button"
                  className="userMenu__item userMenu__item--danger"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                >
                  Sair
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
