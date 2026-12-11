import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { getFavorites, toggleFavorite } from './lib/storage';
import { AdminPage } from './pages/AdminPage';
import { HomePage } from './pages/HomePage';
import { IssueDetailPage } from './pages/IssueDetailPage';
import { NotFoundPage } from './pages/NotFoundPage';
import type { SavedFavoriteItem } from './types/issue';

export function App() {
  const [favorites, setFavorites] = useState<SavedFavoriteItem[]>(() => getFavorites());

  function handleToggleFavorite(item: Omit<SavedFavoriteItem, 'savedAt'>) {
    setFavorites(toggleFavorite(item));
  }

  function isSaved(key: string): boolean {
    return favorites.some((f) => f.key === key);
  }

  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Header favoritesCount={favorites.length} />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route
              path="/"
              element={<HomePage favorites={favorites} onToggleFavorite={handleToggleFavorite} />}
            />
            <Route
              path="/issue/:slug"
              element={
                <IssueDetailPage
                  mode="curated"
                  isSaved={isSaved}
                  onToggleFavorite={handleToggleFavorite}
                />
              }
            />
            <Route
              path="/github/:owner/:repo/:number"
              element={
                <IssueDetailPage
                  mode="github"
                  isSaved={isSaved}
                  onToggleFavorite={handleToggleFavorite}
                />
              }
            />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
