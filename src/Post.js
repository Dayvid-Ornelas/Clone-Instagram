/**
 * Post.js
 * Cartão de publicação no estilo Instagram: cabeçalho (avatar + usuário +
 * ação de excluir), imagem, linha de ações (curtir/comentar/compartilhar/salvar
 * via SVG inline), contagem de curtidas, legenda e seção de comentários em
 * tempo real.
 */
import React, { useEffect, useRef, useState } from 'react';
import firebase from 'firebase';
import { db } from './firebase.js';
import Avatar from './Avatar.js';

function HeartIcon({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path
        d="M12 21s-6.7-4.35-9.33-8.02C1.06 10.75 2.1 7.5 5.03 6.5c1.9-.65 3.8.06 4.97 1.6 1.17-1.54 3.07-2.25 4.97-1.6 2.93 1 3.97 4.25 2.36 6.48C18.7 16.65 12 21 12 21z"
        fill={filled ? '#ed4956' : 'none'}
        stroke={filled ? '#ed4956' : '#262626'}
        strokeWidth="1.8"
      />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path
        d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5z"
        fill="none"
        stroke="#262626"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path
        d="M22 3 11 14M22 3l-7 18-4-7-7-4 18-7z"
        fill="none"
        stroke="#262626"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SaveIcon({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path
        d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"
        fill={filled ? '#262626' : 'none'}
        stroke="#262626"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M9 3.6h6l.4 1.2h3.3a.8.8 0 0 1 0 1.6H5.3a.8.8 0 0 1 0-1.6h3.3L9 3.6zM7 8h10l-.4 9.6a2 2 0 0 1-2 1.9H9.4a2 2 0 0 1-2-1.9L7 8zm3 2.4v7m4-7v7"
        fill="none"
        stroke="#262626"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Carrossel de imagens no estilo Instagram: navegação lateral, indicadores
 * (bolinhas) e arrasto no toque. Com uma só imagem, renderiza normal.
 */
function Carousel({ images, alt }) {
  const [index, setIndex] = useState(0);
  const startX = useRef(null);
  const total = images.length;
  const multi = total > 1;

  const go = (delta) => setIndex((i) => Math.min(Math.max(i + delta, 0), total - 1));

  function onTouchStart(e) {
    startX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e) {
    if (startX.current == null) return;
    const dx = e.changedTouches[0].clientX - startX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    startX.current = null;
  }

  if (!total) return null;

  return (
    <div className="carousel" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <img className="post__image" src={images[index]} alt={alt} />
      {multi && (
        <>
          {index > 0 && (
            <button type="button" className="carousel__nav carousel__nav--prev" onClick={() => go(-1)} aria-label="Imagem anterior">
              ‹
            </button>
          )}
          {index < total - 1 && (
            <button type="button" className="carousel__nav carousel__nav--next" onClick={() => go(1)} aria-label="Próxima imagem">
              ›
            </button>
          )}
          <div className="carousel__dots">
            {images.map((_, i) => (
              <span key={i} className={'carousel__dot' + (i === index ? ' carousel__dot--active' : '')} />
            ))}
          </div>
          <span className="carousel__count">{index + 1}/{total}</span>
        </>
      )}
    </div>
  );
}

export default function Post({ id, info, user, onRequireLogin, onDelete }) {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(info.likes || 0);
  const [saved, setSaved] = useState(false);
  const [comentarios, setComentarios] = useState([]);
  const [texto, setTexto] = useState('');

  useEffect(() => {
    const unsub = db
      .collection('posts')
      .doc(id)
      .collection('comentarios')
      .orderBy('timestamp', 'desc')
      .onSnapshot(
        (snapshot) => {
          setComentarios(
            snapshot.docs.map((document) => ({ id: document.id, info: document.data() }))
          );
        },
        () => setComentarios([])
      );
    return () => unsub();
  }, [id]);

  function toggleLike() {
    setLiked((prev) => {
      setLikes((count) => count + (prev ? -1 : 1));
      return !prev;
    });
  }

  function comentar(e) {
    e.preventDefault();
    const valor = texto.trim();
    if (!valor) return;

    db.collection('posts').doc(id).collection('comentarios').add({
      nome: user,
      comentario: valor,
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
    });
    setTexto('');
  }

  return (
    <article className="post">
      <div className="post__header">
        <div className="post__user">
          <Avatar username={info.username} size={32} />
          <span className="post__username">{info.username}</span>
        </div>
        {user && (
          <button
            type="button"
            className="post__delete"
            onClick={onDelete}
            aria-label={`Excluir publicação de ${info.username}`}
          >
            <TrashIcon />
          </button>
        )}
      </div>

      <Carousel
        images={
          Array.isArray(info.images) && info.images.length
            ? info.images
            : info.image
            ? [info.image]
            : []
        }
        alt={info.titulo || 'Publicação'}
      />

      <div className="post__actions">
        <button type="button" className="post__action" onClick={toggleLike} aria-label="Curtir">
          <HeartIcon filled={liked} />
        </button>
        <button type="button" className="post__action" aria-label="Comentar">
          <CommentIcon />
        </button>
        <button type="button" className="post__action" aria-label="Compartilhar">
          <ShareIcon />
        </button>
        <button
          type="button"
          className="post__action post__action--save"
          onClick={() => setSaved((s) => !s)}
          aria-label="Salvar"
        >
          <SaveIcon filled={saved} />
        </button>
      </div>

      <div className="post__body">
        <p className="post__likes">{likes} curtidas</p>
        {info.titulo && (
          <p className="post__caption">
            <b>{info.username}</b> {info.titulo}
          </p>
        )}

        {comentarios.length > 0 && (
          <div className="post__comments">
            {comentarios.map((val) => (
              <p className="post__comment" key={val.id}>
                <b>{val.info.nome}</b> {val.info.comentario}
              </p>
            ))}
          </div>
        )}

        {user ? (
          <form className="post__addComment" onSubmit={comentar}>
            <input
              type="text"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Adicione um comentário..."
              aria-label={`Comentar em ${info.username}`}
            />
            <button type="submit" disabled={!texto.trim()}>
              Publicar
            </button>
          </form>
        ) : (
          <button type="button" className="post__loginPrompt" onClick={onRequireLogin}>
            Faça login para comentar
          </button>
        )}
      </div>
    </article>
  );
}