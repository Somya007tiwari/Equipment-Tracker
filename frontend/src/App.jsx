import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import { authApi, clearToken, getToken, wakeUpServer } from './services/api';
import { disconnectSocket } from './services/socket';

function App() {
  const [user, setUser] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    async function verifySavedSession() {
      const token = getToken();
      if (!token) {
        wakeUpServer();
        setIsCheckingAuth(false);
        return;
      }

      try {
        const data = await authApi.getMe();
        setUser(data.user);
      } catch {
        clearToken();
        setUser(null);
      } finally {
        setIsCheckingAuth(false);
      }
    }

    verifySavedSession();
  }, []);

  function handleLogout() {
    disconnectSocket();
    clearToken();
    setUser(null);
  }

  if (isCheckingAuth) {
    return <div className="page-loader">Verifying session...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <Login onLoginSuccess={setUser} />}
        />
        <Route
          path="/register"
          element={user ? <Navigate to="/" replace /> : <Register />}
        />
        <Route
          path="/"
          element={
            user ? (
              <Dashboard
                user={user}
                onLogout={handleLogout}
                onSessionExpired={handleLogout}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
