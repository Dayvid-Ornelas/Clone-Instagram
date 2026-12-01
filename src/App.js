/**
 * App.js
 * Componente raiz do clone do Instagram. Mantém o estado de autenticação,
 * assina as coleções `posts` e `stories` em tempo real (com fallback para o
 * seed local quando o Firestore está vazio) e orquestra as telas: header,
 * stories, feed, tela de login, modal de upload e visualizador de story.
 */
import './App.css';
import { useEffect, useState } from 'react';
import { db, auth } from './firebase.js';
import Header from './Header.js';
import Stories from './Stories.js';
import StoryViewer from './StoryViewer.js';
import Post from './Post.js';
import LoginScreen from './LoginScreen.js';
import UploadModal from './UploadModal.js';
import { SEED_POSTS, SEED_STORIES } from './seedData.js';

function App() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState(null);
  const [stories, setStories] = useState(null);

  const [loginOpen, setLoginOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState(null); // null | 'post' | 'story'
  const [viewerIndex, setViewerIndex] = useState(null);

  useEffect(() => {
    const unsubAuth = auth.onAuthStateChanged((val) => {
      setUser(val ? val.displayName || val.email : null);
    });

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
      unsubAuth();
      unsubPosts();
      unsubStories();
    };
  }, []);

  const feed = posts && posts.length > 0 ? posts : SEED_POSTS;
  const storyList = stories && stories.length > 0 ? stories : SEED_STORIES;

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
    auth.signOut();
  }

  return (
    <div className="App">
      <Header
        user={user}
        onLoginClick={openLogin}
        onLogout={handleLogout}
        onUpload={() => (user ? setUploadMode('post') : openLogin())}
      />

      <main className="appMain">
        <Stories stories={storyList} onOpen={(i) => setViewerIndex(i)} onAdd={handleAddStory} />

        <div className="feed">
          {feed.map((val) => (
            <Post
              key={val.id}
              id={val.id}
              info={val.info}
              user={user}
              onRequireLogin={openLogin}
            />
          ))}
        </div>
      </main>

      {loginOpen && <LoginScreen onClose={() => setLoginOpen(false)} />}

      {uploadMode && <UploadModal user={user} mode={uploadMode} onClose={() => setUploadMode(null)} />}

      {viewerIndex !== null && (
        <StoryViewer
          stories={storyList}
          startIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </div>
  );
}

export default App;
