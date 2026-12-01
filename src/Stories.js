/**
 * Stories.js
 * Barra horizontal de stories: primeiro item "Seu story" (com botão + para
 * adicionar) seguido dos avatares com anel de gradiente.
 */
import React from 'react';
import Avatar from './Avatar.js';

export default function Stories({ stories, onOpen, onAdd }) {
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
          <button
            type="button"
            className="stories__item stories__item--button"
            key={story.id}
            onClick={() => onOpen(index)}
          >
            <span className="stories__ring">
              <Avatar username={story.username} image={story.image} size={60} label={`Story de ${story.username}`} />
            </span>
            <span className="stories__name">{story.username}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
