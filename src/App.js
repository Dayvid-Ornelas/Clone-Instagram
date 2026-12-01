/**
 * App.js
 * Componente raiz do clone do Instagram. Mantém o estado de sessão (login via
 * coleção `usuarios`), assina as coleções `posts` e `stories` em tempo real e
 * orquestra as telas: header, stories, feed, login, troca de senha, upload e
 * visualizador de story.
 */
import './App.css';
import { useEffect, useState } from 'react';
import { db } from './firebase.js';
import { getSessionUser, logout as clearSession } from './userStore.js';
import Header from './Header.js';
import Stories from './Stories.js';
import StoryViewer from './StoryViewer.js';
import Post from './Post.js';
import LoginScreen from './LoginScreen.js';
import UploadModal from './UploadModal.js';
import ChangePasswordModal from './ChangePasswordModal.js';

function App() {
  const [user, setUser] = useState(() => getSessionUser());
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);

  const [loginOpen, setLoginOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState(null); // null | 'post' | 'story'
  const [viewerIndex, setViewerIndex] = useState(null);

  useEffect(() => {
    const unsubPosts = db
      .collection('posts')
      .orderBy('timestamp', 'desc')
      .onSnapshot(
        (snapshot) => {
          setPosts(snapshot.docs.map((document) => ({ id: document.id, info: document.data() })));
        },
        () => setPosts([])
      );

    const unsubStories = db
      .collection('stories')
      .orderBy('createdAt', 'desc')
      .onSnapshot(
        (snapshot) => {
          setStories(snapshot.docs.map((document) => ({ id: document.id, ...document.data() })));
        },
        () => setStories([])
      );

    return () => {
      unsubPosts();
      unsubStories();
    };
  }, []);

  function openLogin() {
    setLoginOpen(true);
  }

  function handleAddStory() {
    if (!user) {
      openLogin();
      return;
    }
    setUploadMode('story');
  }

  function handleLogout() {
    clearSession();
    setUser(null);
  }

  function handleLogin(username) {
    setUser(username);
  }

  async function handleDeletePost(post) {
    if (!window.confirm('Deseja excluir esta publicação?')) return;
    try {
      const ref = db.collection('posts').doc(post.id);
      const comments = await ref.collection('comentarios').get();
      await Promise.all(comments.docs.map((doc) => doc.ref.delete()));
      await ref.delete();
    } catch (err) {
      window.alert('Não foi possível excluir a publicação.');
    }
  }

  function handleDeleteStory(story) {
    if (!window.confirm('Deseja excluir este story?')) return;
    db.collection('stories')
      .doc(story.id)
      .delete()
      .then(() => setViewerIndex(null))
      .catch(() => window.alert('Não foi possível excluir o story.'));
  }

  return (
    <div className="App">
      <Header
        user={user}
        onLoginClick={openLogin}
        onLogout={handleLogout}
        onUpload={() => (user ? setUploadMode('post') : openLogin())}
        onChangePassword={() => setPasswordOpen(true)}
      />

      <main className="appMain">
        <Stories
          stories={stories}
          user={user}
          onOpen={(i) => setViewerIndex(i)}
          onAdd={handleAddStory}
          onDeleteStory={handleDeleteStory}
        />

        <div className="feed">
          {posts.map((val) => (
            <Post
              key={val.id}
              id={val.id}
              info={val.info}
              user={user}
              onRequireLogin={openLogin}
              onDelete={() => handleDeletePost(val)}
            />
          ))}
        </div>
      </main>

      {loginOpen && <LoginScreen onClose={() => setLoginOpen(false)} onLogin={handleLogin} />}

      {passwordOpen && <ChangePasswordModal user={user} onClose={() => setPasswordOpen(false)} />}

      {uploadMode && <UploadModal user={user} mode={uploadMode} onClose={() => setUploadMode(null)} />}

      {viewerIndex !== null && stories.length > 0 && (
        <StoryViewer
          stories={stories}
          startIndex={viewerIndex}
          user={user}
          onDeleteStory={handleDeleteStory}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </div>
  );
}

export default App;