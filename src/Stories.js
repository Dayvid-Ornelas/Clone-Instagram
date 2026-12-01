/**
 * Stories.js
 * Barra horizontal de stories: primeiro item "Seu story" (com botão + para
 * adicionar) seguido dos avatares com anel de gradiente. Usuários logados
 * veem um controle de excluir (lixeira) sobre cada thumbnail.
 */
import React from 'react';
import Avatar from './Avatar.js';

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
      <path
        d="M9 3.6h6l.4 1.2h3.3a.8.8 0 0 1 0 1.6H5.3a.8.8 0 0 1 0-1.6h3.3L9 3.6zM7 8h10l-.4 9.6a2 2 0 0 1-2 1.9H9.4a2 2 0 0 1-2-1.9L7 8zm3 2.4v7m4-7v7"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Stories({ stories, user, onOpen, onAdd, onDeleteStory }) {
  return (
    <div className="stories" aria-label="Stories">
      <div className="stories__track">
        <div className="stories__item">
          <Avatar
            username="Seu story"
            size={66}
            plus
            ring
            onClick={onAdd}
            label="Adicionar story"
          />
          <span className="stories__name">Seu story</span>
        </div>

        {stories.map((story, index) => (
          <div className="stories__item stories__item--button" key={story.id}>
            <span className="stories__ring">
              <Avatar
                username={story.username}
                image={story.image}
                size={60}
                onClick={() => onOpen(index)}
                label={`Story de ${story.username}`}
              />
            </span>
            {user && (
              <button
                type="button"
                className="stories__delete"
                onClick={() => onDeleteStory(story)}
                aria-label={`Excluir story de ${story.username}`}
              >
                <TrashIcon />
              </button>
            )}
            <span className="stories__name">{story.username}</span>
          </div>
        ))}
      </div>
    </div>
  );
}