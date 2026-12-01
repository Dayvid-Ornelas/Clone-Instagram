/**
 * Avatar.js
 * Avatar circular reutilizável (foto, inicial do usuário e anel de gradiente).
 */
import React from 'react';

function initial(name) {
  const clean = (name || '').trim();
  return clean ? clean.charAt(0).toUpperCase() : '?';
}

/**
 * @param {object} props
 * @param {string} [props.username] Nome exibido / usado para gerar a inicial.
 * @param {string} [props.image] Data URL ou caminho de imagem.
 * @param {number} [props.size=44] Diâmetro em pixels.
 * @param {boolean} [props.ring=false] Desenha o anel de gradiente (stories).
 * @param {boolean} [props.plus=false] Mostra o selo "+" (adicionar story).
 * @param {Function} [props.onClick]
 * @param {string} [props.label] aria-label do botão.
 */
export default function Avatar({
  username,
  image,
  size = 44,
  ring = false,
  plus = false,
  onClick,
  label,
}) {
  return (
    <button
      type="button"
      className={`avatar${ring ? ' avatar--ring' : ''}${plus ? ' avatar--plus' : ''}`}
      style={{ width: size, height: size }}
      onClick={onClick}
      aria-label={label || username || 'Perfil'}
    >
      {image ? (
        <img className="avatar__img" src={image} alt={username || 'avatar'} />
      ) : (
        <span className="avatar__initials" style={{ fontSize: Math.round(size * 0.42) }}>
          {initial(username)}
        </span>
      )}
      {plus && <span className="avatar__badge" aria-hidden="true">+</span>}
    </button>
  );
}
