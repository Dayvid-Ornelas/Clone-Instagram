// src/App.test.js
/**
 * Smoke tests: montam a App sem rede.
 * O módulo de Firebase é mockado para o teste não depender do Firestore/Auth.
 * Verificamos que o cabeçalho renderiza, que o feed de exemplo aparece e que
 * clicar no avatar abre a tela de login.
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
      collection: () => ({ orderBy: () => ({ onSnapshot }), add: () => Promise.resolve() }),
      update: () => Promise.resolve(),
    }),
    add: () => Promise.resolve(),
  });
  return {
    db: { collection },
    auth: {
      onAuthStateChanged: () => () => {},
      signInWithEmailAndPassword: () => Promise.resolve({ user: {} }),
      createUserWithEmailAndPassword: () =>
        Promise.resolve({ user: { updateProfile: () => Promise.resolve() } }),
      signOut: () => Promise.resolve(),
    },
    storage: {},
    functions: {},
  };
});

test('renderiza o cabeçalho com o logotipo do Instagram', () => {
  render(<App />);
  expect(screen.getByRole('img', { name: /instagram/i })).toBeInTheDocument();
});

test('renderiza o feed de exemplo (seed)', () => {
  render(<App />);
  expect(screen.getByText(/Um dia de sol/i)).toBeInTheDocument();
  expect(screen.getAllByText(/Seu story/i).length).toBeGreaterThan(0);
});

test('clicar no avatar abre a tela de login', () => {
  render(<App />);
  fireEvent.click(screen.getByLabelText(/entrar/i));
  expect(screen.getByPlaceholderText(/e-mail/i)).toBeInTheDocument();
});
