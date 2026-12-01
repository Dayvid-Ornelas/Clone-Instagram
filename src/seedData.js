/**
 * seedData.js
 * Conteúdo local de demonstração.
 *
 * Como o Firestore pode estar vazio (ou indisponível) num ambiente novo,
 * o app cai para este seed: 3 posts e 3 stories com imagens placeholder
 * empacotadas em `public/images/`.
 */

const pub = process.env.PUBLIC_URL || '';

export const SEED_POSTS = [
  {
    id: 'seed-1',
    seed: true,
    info: {
      titulo: 'Um dia de sol e gradient laranja 🧡',
      image: `${pub}/images/post1.svg`,
      username: 'ana.souza',
      likes: 128,
    },
  },
  {
    id: 'seed-2',
    seed: true,
    info: {
      titulo: 'Roxo é a nova vibe 💜',
      image: `${pub}/images/post2.svg`,
      username: 'bruno.dev',
      likes: 74,
    },
  },
  {
    id: 'seed-3',
    seed: true,
    info: {
      titulo: 'Céu azul e paz ✨',
      image: `${pub}/images/post3.svg`,
      username: 'carla.photo',
      likes: 201,
    },
  },
];

export const SEED_STORIES = [
  { id: 'seed-story-1', seed: true, username: 'Seu story', image: `${pub}/images/story1.svg` },
  { id: 'seed-story-2', seed: true, username: 'bruno.dev', image: `${pub}/images/story2.svg` },
  { id: 'seed-story-3', seed: true, username: 'carla.photo', image: `${pub}/images/story3.svg` },
];
