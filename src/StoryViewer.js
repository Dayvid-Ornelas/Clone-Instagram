/**
 * StoryViewer.js
 * Visualizador de story em tela cheia: barras de progresso segmentadas no topo,
 * avanço automático (~5s), toque nas metades esquerda/direita para navegar e
 * botão X para fechar. Usa refs para o callback/lista para o temporizador não
 * reiniciar a cada re-render do componente pai.
 */
import React, { useEffect, useRef, useState } from 'react';

const STORY_DURATION = 5000;

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M9 3.6h6l.4 1.2h3.3a.8.8 0 0 1 0 1.6H5.3a.8.8 0 0 1 0-1.6h3.3L9 3.6zM7 8h10l-.4 9.6a2 2 0 0 1-2 1.9H9.4a2 2 0 0 1-2-1.9L7 8zm3 2.4v7m4-7v7"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function StoryViewer({ stories, startIndex = 0, onClose, user, onDeleteStory }) {
  const [index, setIndex] = useState(startIndex);

  const onCloseRef = useRef(onClose);
  const storiesRef = useRef(stories);
  const indexRef = useRef(index);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    storiesRef.current = stories;
  }, [stories]);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    setIndex(startIndex);
  }, [startIndex]);

  // Fecha o visualizador se não houver stories.
  useEffect(() => {
    const list = storiesRef.current;
    if (!list || list.length === 0) {
      onCloseRef.current();
    }
  }, []);

  // Avanço automático.
  useEffect(() => {
    const timer = setTimeout(() => {
      const list = storiesRef.current || [];
      if (indexRef.current < list.length - 1) {
        setIndex(indexRef.current + 1);
      } else {
        onCloseRef.current();
      }
    }, STORY_DURATION);
    return () => clearTimeout(timer);
  }, [index]);

  // Teclado: Esc fecha, setas navegam.
  useEffect(() => {
    function onKey(e) {
      const list = storiesRef.current || [];
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key === 'ArrowRight') setIndex(Math.min(indexRef.current + 1, list.length - 1));
      if (e.key === 'ArrowLeft') setIndex(Math.max(indexRef.current - 1, 0));
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!stories || stories.length === 0) return null;

  const current = stories[index];

  function goPrev() {
    if (index > 0) setIndex(index - 1);
  }

  function goNext() {
    if (index < stories.length - 1) {
      setIndex(index + 1);
    } else {
      onClose();
    }
  }

  return (
    <div className="storyViewer" role="dialog" aria-label="Visualizador de story">
      <div className="storyViewer__frame">
        <div className="storyViewer__progress">
          {stories.map((story, i) => (
            <div className="storyViewer__bar" key={story.id}>
              <div
                key={`${story.id}-${i === index ? index : 'idle'}`}
                className={`storyViewer__fill${
                  i < index ? ' storyViewer__fill--done' : ''
                }${i === index ? ' storyViewer__fill--active' : ''}`}
              />
            </div>
          ))}
        </div>

        <div className="storyViewer__head">
          <img className="storyViewer__avatar" src={current.image} alt={current.username} />
          <span className="storyViewer__user">{current.username}</span>
          {user && (
            <button
              type="button"
              className="storyViewer__delete"
              onClick={() => onDeleteStory(current)}
              aria-label={`Excluir story de ${current.username}`}
            >
              <TrashIcon />
            </button>
          )}
          <button
            type="button"
            className="storyViewer__close"
            onClick={onClose}
            aria-label="Fechar story"
          >
            ×
          </button>
        </div>

        <img className="storyViewer__media" src={current.image} alt={current.username} />

        <button
          type="button"
          className="storyViewer__nav storyViewer__nav--prev"
          onClick={goPrev}
          aria-label="Story anterior"
        />
        <button
          type="button"
          className="storyViewer__nav storyViewer__nav--next"
          onClick={goNext}
          aria-label="Próximo story"
        />
      </div>
    </div>
  );
}
