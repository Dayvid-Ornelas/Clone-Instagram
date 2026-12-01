# 📸 Clone do Instagram

Um clone funcional do Instagram construído com **React** e **Firebase**, com uma
interface autêntica (mobile-first, ~470px) e suporte a **stories**.

O app reproduz o fluxo principal de uma rede social de fotos — autenticação,
feed em tempo real, comentários, publicação e stories — com as imagens
armazenadas como **data URLs (base64) no Firestore**.

> ⚠️ **Firebase Storage está bloqueado** neste projeto (HTTP `402 Payment Required`).
> Por isso, **nenhuma parte do app usa o Storage**: posts e stories guardam a
> imagem comprimida em base64 diretamente no Firestore.

---

## ✨ Funcionalidades

- **Autenticação** — tela dedicada de login/cadastro (e-mail + senha, Firebase
  Authentication), com `displayName` (username). Abre ao clicar no avatar.
- **Feed em tempo real** — posts carregados do Firestore via `onSnapshot`.
- **Stories** — coleção `stories` no Firestore, barra horizontal com anéis de
  gradiente e visualizador em tela cheia (barras de progresso, avanço de ~5s,
  toque nas laterais para navegar, X para fechar).
- **Publicar** — upload de post **ou** story: a imagem é comprimida no cliente
  (`<canvas>`, JPEG ~0.7, lado máx. ~900px) e salva como base64 no Firestore.
- **Comentários** — subcoleção `comentarios` por post, em tempo real.
- **Seed local** — 3 posts e 3 stories de exemplo (SVGs em `public/images/`)
  usados como *fallback* quando o Firestore está vazio, para a demo sempre renderizar.
- **Sessão persistente** — estado de login mantido via `onAuthStateChanged`.

---

## 🛠️ Stack

| Camada        | Tecnologia                          |
| ------------- | ----------------------------------- |
| Front-end     | React 18 (Create React App 5)       |
| Banco de dados| Cloud Firestore (tempo real)        |
| Autenticação  | Firebase Authentication             |
| Imagens       | base64 (data URL) no Firestore      |
| SDK           | Firebase v8 (API namespaced)        |

---

## 🚀 Como rodar

```bash
git clone https://github.com/Dayvid-Ornelas/Clone-Instagram.git
cd Clone-Instagram
npm install
npm start          # http://localhost:3000
```

Build de produção e testes:

```bash
npm run build
npm test
```

---

## 📁 Estrutura

```
src/
├── App.js          # raiz: auth + assinatura de posts/stories + orquestração das telas
├── Header.js       # cabeçalho (logotipo, ícones, avatar e menu do usuário)
├── Stories.js      # barra horizontal de stories
├── StoryViewer.js  # visualizador de story em tela cheia
├── Post.js         # cartão de publicação + comentários
├── LoginScreen.js  # tela dedicada de login/cadastro
├── UploadModal.js  # upload de post/story (base64, sem Storage)
├── Avatar.js       # avatar circular reutilizável
├── imageUtils.js   # compressão de imagem via canvas
├── seedData.js     # seed local de posts e stories
├── firebase.js     # inicialização do Firebase
└── App.css         # estilos
```

### Modelo de dados (Firestore)

```
posts/{postId}
  ├── titulo:    string
  ├── image:     string (data URL base64)
  ├── username:  string
  ├── timestamp: serverTimestamp
  └── comentarios/{comentarioId}
        ├── nome:       string
        ├── comentario: string
        └── timestamp:  serverTimestamp

stories/{storyId}
  ├── username:  string
  ├── image:     string (data URL base64)
  └── createdAt: serverTimestamp
```

---

## 👤 Autor

**Dayvid Ornelas** — [@Dayvid-Ornelas](https://github.com/Dayvid-Ornelas)

<p align="center"><i>Projeto de estudo — feito para aprender, compartilhado para evoluir.</i></p>
