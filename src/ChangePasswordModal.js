/**
 * ChangePasswordModal.js
 * Modal simples de troca de senha, acessível com o usuário logado. Coleta
 * "nova senha" e "confirmar senha" e atualiza `usuarios.senhaHash`.
 */
import React, { useState } from 'react';
import { changePassword } from './userStore.js';

export default function ChangePasswordModal({ user, onClose }) {
  const [nova, setNova] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!nova || !confirmar) {
      setError('Preencha os dois campos.');
      return;
    }
    if (nova !== confirmar) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      await changePassword(user, nova);
      onClose();
    } catch (err) {
      setError(err.message || 'Não foi possível alterar a senha.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal" role="dialog" aria-label="Alterar senha">
      <div className="modal__card">
        <button type="button" className="modal__close" onClick={onClose} aria-label="Fechar">
          ×
        </button>
        <h2 className="modal__title">Alterar senha</h2>

        <form className="modal__form" onSubmit={handleSubmit}>
          <input
            type="password"
            value={nova}
            onChange={(e) => setNova(e.target.value)}
            placeholder="Nova senha"
            autoComplete="new-password"
            required
          />
          <input
            type="password"
            value={confirmar}
            onChange={(e) => setConfirmar(e.target.value)}
            placeholder="Confirmar senha"
            autoComplete="new-password"
            required
          />

          {error && <p className="modal__error">{error}</p>}

          <button type="submit" className="modal__submit" disabled={loading}>
            {loading ? 'Salvando...' : 'Salvar nova senha'}
          </button>
        </form>
      </div>
    </div>
  );
}