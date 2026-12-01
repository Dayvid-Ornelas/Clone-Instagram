/**
 * UploadModal.js
 * Modal de publicação. Dois modos:
 *  - 'post'  → cria um documento em `posts` (titulo, image, images, username, timestamp)
 *  - 'story' → cria um documento em `stories` (username, image, createdAt)
 *
 * Posts aceitam VÁRIAS imagens (carrossel): `images` guarda todas; `image`
 * mantém a primeira por compatibilidade. Stories continuam com uma só.
 * Cada imagem é comprimida no cliente (canvas, JPEG ~0.7, lado máx. ~900px)
 * e gravada como data URL (base64) no Firestore — Storage não é usado.
 */
import React, { useState } from 'react';
import firebase from 'firebase';
import { db } from './firebase.js';
import { compressImage } from './imageUtils.js';

const MAX_POST_IMAGES = 10;

export default function UploadModal({ user, mode = 'post', onClose }) {
  const [previews, setPreviews] = useState([]); // lista de data URLs (base64)
  const [titulo, setTitulo] = useState('');
  const [status, setStatus] = useState('idle'); // idle | processing | saving
  const [error, setError] = useState('');

  const isStory = mode === 'story';
  const busy = status !== 'idle';
  const maxImages = isStory ? 1 : MAX_POST_IMAGES;

  /** Processa os arquivos escolhidos. append=true adiciona; false substitui. */
  async function handleFiles(e, append) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setError('');
    setStatus('processing');
    try {
      const current = append ? previews : [];
      const room = Math.max(maxImages - current.length, 0);
      const chosen = files.slice(0, room);
      const processed = [];
      for (const f of chosen) {
        processed.push(await compressImage(f, 900, 0.7));
      }
      setPreviews([...current, ...processed]);
    } catch (err) {
      setError(err.message || 'Não foi possível processar a imagem.');
    } finally {
      setStatus('idle');
      e.target.value = '';
    }
  }

  function removeAt(index) {
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!previews.length) {
      setError('Selecione ao menos uma imagem.');
      return;
    }

    setError('');
    setStatus('saving');

    try {
      if (isStory) {
        await db.collection('stories').add({
          username: user,
          image: previews[0],
          createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        });
      } else {
        await db.collection('posts').add({
          titulo,
          image: previews[0], // compatibilidade
          images: previews, // carrossel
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
            <input
              type="file"
              accept="image/*"
              multiple={!isStory}
              onChange={(e) => handleFiles(e, false)}
            />
            <span>{previews.length ? 'Escolher outras imagens' : 'Escolher imagem'}</span>
          </label>

          {status === 'processing' && <p className="modal__hint">Processando imagem...</p>}

          {previews.length > 0 && (
            <div className="modal__thumbnails">
              {previews.map((src, i) => (
                <div className="modal__thumb" key={i}>
                  <img src={src} alt={`Imagem ${i + 1}`} />
                  <button
                    type="button"
                    className="modal__thumbRemove"
                    onClick={() => removeAt(i)}
                    aria-label={`Remover imagem ${i + 1}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {!isStory && previews.length > 0 && previews.length < maxImages && (
            <label className="modal__addMore">
              <input type="file" accept="image/*" multiple onChange={(e) => handleFiles(e, true)} />
              <span>+ Adicionar mais imagem</span>
            </label>
          )}

          {!isStory && previews.length > 1 && (
            <p className="modal__hint">{previews.length} imagens — vai virar um carrossel 🎠</p>
          )}

          {error && <p className="modal__error">{error}</p>}

          <button type="submit" className="modal__submit" disabled={busy || !previews.length}>
            {status === 'saving' ? 'Publicando...' : 'Compartilhar'}
          </button>
        </form>
      </div>
    </div>
  );
}
