// src/App.test.js
/**
 * Smoke tests: montam a App sem rede.
 * O módulo de Firebase é mockado para o teste não depender do Firestore.
 * Verificamos que o cabeçalho renderiza e que, sem dados do Firestore, o app
 * mostra apenas os stories (item "Seu story") e um feed vazio — sem conteúdo
 * de exemplo/seed.
 */
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App.js';

jest.mock('./firebase.js', () => {
  const snapshot = { docs: [] };
  const onSnapshot = (cb) => {
    if (typeof cb === 'function') cb(snapshot);
    return () => {};
  };
  const collection = () => ({
    orderBy: () => ({ onSnapshot }),
    doc: () => ({
      collection: () => ({
        orderBy: () => ({ onSnapshot }),
        add: () => Promise.resolve(),
        get: () => Promise.resolve(snapshot),
      }),
      update: () => Promise.resolve(),
      delete: () => Promise.resolve(),
      get: () => Promise.resolve(snapshot),
    }),
    add: () => Promise.resolve({ id: 'doc-id', ref: { update: () => Promise.resolve() } }),
  });
  return {
    db: { collection },
  };
});

test('renderiza o cabeçalho com o logotipo do Instagram', () => {
  render(<App />);
  expect(screen.getByRole('img', { name: /instagram/i })).toBeInTheDocument();
});

test('renderiza a área de stories sem conteúdo de exemplo', () => {
  render(<App />);
  expect(screen.getAllByText(/seu story/i).length).toBeGreaterThan(0);
  // Conteúdo de seed foi removido: nenhum post de demonstração deve aparecer.
  expect(screen.queryByText(/um dia de sol/i)).not.toBeInTheDocument();
});

test('clicar no avatar abre a tela de login', () => {
  render(<App />);
  fireEvent.click(screen.getByLabelText(/entrar/i));
  expect(screen.getByPlaceholderText(/nome de usuário ou e-mail/i)).toBeInTheDocument();
});