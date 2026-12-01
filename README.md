# 📸 Clone do Instagram

Um clone funcional do Instagram construído com **React** e **Firebase**, desenvolvido durante o curso de JavaScript da [DuckCode](https://duckcode.com.br/).

O projeto reproduz o fluxo principal de uma rede social de fotos: autenticação de usuários, feed de publicações em tempo real, comentários e upload de imagens — tudo persistido no Firebase (Authentication, Firestore e Storage).

---

## ✨ Funcionalidades

- **Autenticação de usuários** — cadastro e login com e-mail e senha (Firebase Authentication), com `displayName` (username) por usuário.
- **Feed de publicações em tempo real** — os posts são carregados do Firestore e atualizados automaticamente via `onSnapshot` (sem recarregar a página).
- **Upload de fotos** — envio de imagem para o Firebase Storage, com barra de progresso, e criação do post vinculada ao usuário logado.
- **Comentários** — cada post tem sua própria coleção de comentários, também em tempo real.
- **Sessão persistente** — o estado de login é mantido entre recarregamentos (`onAuthStateChanged`).
- **Interface com modais** — criação de conta e upload em janelas modais, no estilo da aplicação original.

---

## 🛠️ Stack

| Camada | Tecnologia |
|---|---|
| Front-end | React 18 (Create React App / `react-scripts` 5) |
| Banco de dados | Cloud Firestore (NoSQL, tempo real) |
| Autenticação | Firebase Authentication |
| Armazenamento | Firebase Storage |
| SDK | Firebase v8 (API namespaced) |

---

## 🚀 Como rodar

**Pré-requisitos:** Node.js 18+ e npm.

```bash
# 1. Clonar
git clone https://github.com/Dayvid-Ornelas/Clone-Instagram.git
cd Clone-Instagram

# 2. Instalar dependências
npm install

# 3. Rodar em modo desenvolvimento
npm start
```

A aplicação abre em `http://localhost:3000`.

**Build de produção:**

```bash
npm run build
```

<details>
<summary>Usando Windows (PowerShell)?</summary>

Os comandos de limpeza mudam no PowerShell:

```powershell
Remove-Item -Recurse -Force node_modules
npm ci
npm start
```

</details>

---

## 📁 Estrutura do projeto

```
Clone-Instagram/
├── public/               # Arquivos estáticos (index.html, ícones, manifest)
├── src/
│   ├── App.js            # Componente raiz — feed e estado de autenticação
│   ├── Header.js         # Cabeçalho, login/cadastro e upload de post
│   ├── Post.js           # Cartão de publicação + lista de comentários
│   ├── firebase.js       # Inicialização do Firebase (auth, db, storage)
│   ├── App.css           # Estilos dos componentes
│   ├── index.js          # Ponto de entrada do React
│   └── index.css         # Estilos globais
├── firebase.json         # Configuração de hosting do Firebase
└── package.json
```

---

## ⚙️ Como funciona

1. **`firebase.js`** inicializa o app Firebase e exporta as instâncias de `auth`, `db` e `storage`.
2. **`App.js`** escuta `onAuthStateChanged` para saber se há usuário logado e assina a coleção `posts` com `orderBy('timestamp', 'desc').onSnapshot(...)`, atualizando o feed em tempo real.
3. **`Header.js`** cuida de login, cadastro e do upload: a imagem sobe para o Storage, a URL pública é obtida e um novo documento é criado em `posts` com título, imagem, username e timestamp.
4. **`Post.js`** assina a subcoleção `comentarios` de cada post e permite adicionar novos comentários.

### Modelo de dados (Firestore)

```
posts/{postId}
  ├── titulo:    string
  ├── image:     string (URL do Storage)
  ├── username:  string
  ├── timestamp: serverTimestamp
  └── comentarios/{comentarioId}
        ├── nome:       string
        ├── comentario: string
        └── timestamp:  serverTimestamp
```

---

## ⚠️ Observação sobre as imagens

As imagens de exemplo originalmente ficavam no **Firebase Storage** do projeto de estudo. Como o plano gratuito do Google passou a exigir billing (plano Blaze) para o Storage, as URLs antigas hoje respondem com HTTP `402 Payment Required` — então as fotos de exemplo podem não aparecer sem reativar o billing ou mover os arquivos para um armazenamento próprio.

Esse é o único ponto que depende de configuração externa; toda a lógica da aplicação continua íntegra.

---

## 🎓 Contexto

Projeto desenvolvido como parte do curso de JavaScript da **DuckCode**, com o objetivo de praticar:

- Componentização com React (props, estado, hooks como `useState` e `useEffect`);
- Integração do front-end com serviços do Firebase;
- Leitura e escrita de dados em tempo real no Firestore;
- Upload e recuperação de arquivos no Storage;
- Manipulação de formulários e do DOM em uma SPA.

---

## 👤 Autor

**Dayvid Ornelas**
- GitHub: [@Dayvid-Ornelas](https://github.com/Dayvid-Ornelas)
- Ornelas Web Solutions — *"Criando soluções digitais que impulsionam seu negócio!"*

---

<p align="center"><i>Projeto de estudo — feito para aprender, compartilhado para evoluir.</i></p>
