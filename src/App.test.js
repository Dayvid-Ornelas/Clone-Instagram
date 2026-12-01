// src/App.test.js
/**
 * Smoke test: monta a App sem rede, garantindo que a árvore de componentes
 * renderiza e que o formulário de criação de conta aparece na tela.
 * O módulo de Firebase é mockado para o teste não depender do Firestore.
 */
import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./firebase.js', () => ({
  db: {
    collection: () => ({
      orderBy: () => ({ onSnapshot: () => () => {} }),
      doc: () => ({ collection: () => ({ orderBy: () => ({ onSnapshot: () => () => {} }) }) }),
    }),
  },
  auth: { onAuthStateChanged: () => () => {} },
  storage: {},
  functions: {},
}));

test('renderiza o cabeçalho com o formulário de login', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /criar conta/i })).toBeInTheDocument();
});
