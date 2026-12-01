/**
 * UploadModal.js
 * Modal de publicação. Funciona em dois modos:
 *  - 'post'  → cria um documento em `posts` (titulo, image, username, timestamp)
 *  - 'story' → cria um documento em `stories` (username, image, createdAt)
 *
 * A imagem é comprimida no cliente (canvas, JPEG ~0.7, lado máx. ~900px) e
 * gravada como data URL (base64) no Firestore. O Firebase Storage, que está
 * bloqueado, NÃO é usado em nenhum ponto.
 */
import React, { useState } from 'react';
import firebase from 'firebase';
import { db } from './firebase.js';
import { compressImage } from './imageUtils.js';

export default function UploadModal({ user, mode = 'post', onClose }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [titulo, setTitulo] = useState('');
  const [status, setStatus] = useState('idle'); // idle | processing | saving
  const [error, setError] = useState('');

  const isStory = mode === 'story';
  const busy = status !== 'idle';

  async function handleFile(e) {
    const selected = e.target.files && e.target.files[0];
    if (!selected) return;
    setError('');
    setFile(selected);
    setStatus('processing');
    try {
      const dataUrl = await compressImage(selected, 900, 0.7);
      setPreview(dataUrl);
    } catch (err) {
      setError(err.message || 'Não foi possível processar a imagem.');
      setFile(null);
    } finally {
      setStatus('idle');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!preview) {
      setError('Selecione uma imagem primeiro.');
      return;
    }

    setError('');
    setStatus('saving');

    try {
      if (isStory) {
        await db.collection('stories').add({
          username: user,
          image: preview,
          createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        });
      } else {
        await db.collection('posts').add({
          titulo,
          image: preview,
          username: user,
          timestamp: firebase.firestore.FieldValue.serverTimestamp(),
        });
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Não foi possível publicar.');
      setStatus('idle');
    }
  }

  return (
    <div className="modal" role="dialog" aria-label={isStory ? 'Adicionar story' : 'Nova publicação'}>
      <div className="modal__card">
        <button type="button" className="modal__close" onClick={onClose} aria-label="Fechar">
          ×
        </button>
        <h2 className="modal__title">{isStory ? 'Adicionar story' : 'Nova publicação'}</h2>

        <form className="modal__form" onSubmit={handleSubmit}>
          {!isStory && (
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Escreva uma legenda..."
            />
          )}

          <label className="modal__file">
            <input type="file" accept="image/*" onChange={handleFile} />
            <span>{file ? file.name : 'Escolher imagem'}</span>
          </label>

          {status === 'processing' && <p className="modal__hint">Processando imagem...</p>}

          {preview && (
            <img className="modal__preview" src={preview} alt="Pré-visualização" />
          )}

          {error && <p className="modal__error">{error}</p>}

          <button type="submit" className="modal__submit" disabled={busy || !preview}>
            {status === 'saving' ? 'Publicando...' : 'Compartilhar'}
          </button>
        </form>
      </div>
    </div>
  );
}
