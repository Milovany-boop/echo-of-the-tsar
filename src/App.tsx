import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './firebase/config';
import { Gallery } from './components/Gallery';
import './App.css';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Ошибка входа:", error);
    }
  };

  const handleLogout = () => {
    signOut(auth);
  };

  if (loading) return <div className="loading-screen">Загрузка музея...</div>;

  if (!user) {
    return (
      <div className="login-screen">
        <div className="login-card">
          <h1>Эхо царя</h1>
          <p className="subtitle">Интерактивный музей Ивана Грозного</p>
          <p className="login-desc">Войдите, чтобы сохранять прогресс и попасть в таблицу рекордов.</p>
          <button className="btn-primary" onClick={handleLogin}>
            Войти через Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="museum-container">
      <header className="museum-header">
        <div className="user-info">
          <span>Исследователь: {user.displayName}</span>
          <button className="btn-logout" onClick={handleLogout}>Выйти</button>
        </div>
        <h1>Зал I. Порог времени</h1>
        <p className="subtitle">Изучите картины, чтобы найти первые связи</p>
      </header>
      <main>
        <Gallery />
      </main>
    </div>
  );
}

export default App;