/**
 * userStore.js
 * Login/cadastro/troca de senha baseados no Firestore (coleção `usuarios`),
 * sem depender do Firebase Auth.
 *
 * - A senha nunca é armazenada em texto puro: gravamos um hash SHA-256
 *   (Web Crypto) no campo `senhaHash`.
 * - O login aceita nome de usuário OU e-mail.
 * - A sessão (nome de usuário) é persistida em localStorage.
 */
import { db } from './firebase.js';

const SESSION_KEY = 'instagram_clone_session';

/** Gera o hash SHA-256 (hex) de uma string. */
export async function sha256(text) {
  const data = new TextEncoder().encode(String(text));
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/** Busca um único documento de `usuarios` por um campo igual a um valor. */
async function findByField(field, value) {
  const snapshot = await db
    .collection('usuarios')
    .where(field, '==', value)
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() };
}

export function getSessionUser() {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSessionUser(username) {
  try {
    if (username) {
      localStorage.setItem(SESSION_KEY, username);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    /* storage indisponível: ignora */
  }
}

/**
 * Autentica por nome de usuário OU e-mail + senha.
 * @returns {Promise<object>} Documento do usuário (com id).
 */
export async function login(identifier, password) {
  const value = (identifier || '').trim();
  if (!value) throw new Error('Informe seu nome de usuário ou e-mail.');
  if (!password) throw new Error('Informe sua senha.');

  let user = await findByField('username', value);
  if (!user) user = await findByField('email', value);

  if (!user) throw new Error('Usuário não encontrado.');

  const hash = await sha256(password);
  if (user.senhaHash !== hash) throw new Error('Senha incorreta.');

  setSessionUser(user.username);
  return user;
}

/**
 * Cria um novo documento em `usuarios`.
 * @returns {Promise<object>} Documento criado (com id).
 */
export async function signup(username, email, password) {
  const name = (username || '').trim();
  const mail = (email || '').trim();

  if (!name) throw new Error('Informe um nome de usuário.');
  if (!mail) throw new Error('Informe seu e-mail.');
  if (!password) throw new Error('Informe uma senha.');

  const existing = await findByField('username', name);
  if (existing) throw new Error('Este nome de usuário já está em uso.');

  const senhaHash = await sha256(password);

  const docRef = await db.collection('usuarios').add({
    username: name,
    email: mail,
    senhaHash,
    criadoEm: new Date().toISOString(),
  });

  setSessionUser(name);
  return { id: docRef.id, username: name, email: mail, senhaHash, criadoEm: new Date().toISOString() };
}

/**
 * Altera a senha do usuário logado (atualiza `senhaHash`).
 */
export async function changePassword(username, newPassword) {
  if (!username) throw new Error('Sessão expirada. Entre novamente.');
  if (!newPassword) throw new Error('Informe a nova senha.');

  const snapshot = await db
    .collection('usuarios')
    .where('username', '==', username)
    .limit(1)
    .get();

  if (snapshot.empty) throw new Error('Usuário não encontrado.');

  const senhaHash = await sha256(newPassword);
  await snapshot.docs[0].ref.update({ senhaHash });
}

/**
 * Define/redefine a senha por nome de usuário (ou e-mail), SEM exigir a senha
 * antiga — usado no "Esqueceu a senha?" da tela de login. Se o usuário ainda
 * não existir na coleção, cria o registro (permite adotar contas antigas).
 */
export async function setPassword(identifier, newPassword) {
  const value = (identifier || '').trim();
  if (!value) throw new Error('Informe seu nome de usuário ou e-mail.');
  if (!newPassword) throw new Error('Informe a nova senha.');

  const senhaHash = await sha256(newPassword);

  let user = await findByField('username', value);
  if (!user) user = await findByField('email', value);

  if (user) {
    await db.collection('usuarios').doc(user.id).update({ senhaHash });
    return user;
  }

  const isEmail = value.includes('@');
  const name = isEmail ? value.split('@')[0] : value;
  const docRef = await db.collection('usuarios').add({
    username: name,
    email: isEmail ? value : '',
    senhaHash,
    criadoEm: new Date().toISOString(),
  });
  return { id: docRef.id, username: name, email: isEmail ? value : '', senhaHash };
}

export function logout() {
  setSessionUser(null);
}