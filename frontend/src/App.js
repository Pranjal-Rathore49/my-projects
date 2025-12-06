import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Auth from './components/Auth';
import ChatThread from './components/ChatThread';
import Dashboard from './components/Dashboard';
import SeniorProfileEditor from './components/SeniorProfileEditor'; 
import SearchMentor from './components/SearchMentor'; 
import PrivateRoute from './components/PrivateRoute'; 
import JuniorInbox from './components/JuniorInbox';
import './index.css';

function MainApp() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [notification, setNotification] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem('token')) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setNotification({ msg: 'Logged out successfully.', type: 'success' });
    navigate('/');
    setTimeout(() => setNotification(null), 3000);
  };

  const showNotification = (msg, type) => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Senior-Junior Interaction Portal</h1>
        {isLoggedIn && (
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        )}
      </header>

      {notification && (
        <div className={`notification-bar ${notification.type} animated-slide-down`}>
          {notification.msg}
        </div>
      )}

      <Routes>
        <Route
          path="/"
          element={
            <Auth
              setIsLoggedIn={setIsLoggedIn}
              showNotification={showNotification}
            />
          }
        />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard showNotification={showNotification} />
            </PrivateRoute>
          }
        />
        <Route
          path="/profile/senior/edit"
          element={
            <PrivateRoute>
              <SeniorProfileEditor showNotification={showNotification} />
            </PrivateRoute>
          }
        />
        <Route
          path="/search"
          element={
            <PrivateRoute>
              <SearchMentor showNotification={showNotification} />
            </PrivateRoute>
          }
        />
        <Route
          path="/inbox"
          element={
            <PrivateRoute>
              <JuniorInbox />
            </PrivateRoute>
          }
        />
        {/* NEW: common chat thread route */}
        <Route
          path="/chat/:otherId"
          element={
            <PrivateRoute>
              <ChatThread />
            </PrivateRoute>
          }
        />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <MainApp />
    </Router>
  );
}

export default App;
