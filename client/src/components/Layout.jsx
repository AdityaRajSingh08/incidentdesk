import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../hooks/useTheme.js';
import { spring } from './animations.js';
import { Assistant } from './Assistant.jsx';
import { Brand } from './Brand.jsx';
import { CommandPalette } from './CommandPalette.jsx';

const LINKS = [
  { to: '/', label: 'Dashboard' },
  { to: '/board', label: 'Board' },
  { to: '/incidents', label: 'Incidents' },
];

export function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(false);
  const themeLabel = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`;

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        // Leave other open dialogs alone.
        if (!document.querySelector('dialog[open]')) setSearching(true);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  async function handleLogout() {
    setError('');
    try {
      await logout();
    } catch (err) {
      setError(err.message);
    }
  }

  const actions = [
    { id: 'report', label: 'Report incident', hint: 'Action', run: () => navigate('/incidents/new') },
    ...LINKS.map(({ to, label }) => ({ id: to, label, hint: 'Page', run: () => navigate(to) })),
    { id: 'theme', label: themeLabel, hint: 'Action', run: toggleTheme },
    { id: 'logout', label: 'Log out', hint: 'Action', run: handleLogout },
  ];

  return (
    <>
      <motion.header className="topbar" initial={{ y: -70 }} animate={{ y: 0 }} transition={spring}>
        <Link to="/" className="brand-link"><Brand /></Link>
        <nav className="topbar-nav" aria-label="Main">
          {LINKS.map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === '/'}>
              {({ isActive }) => (
                <>
                  {label}
                  {/* The shared layoutId makes the underline slide between links. */}
                  {isActive && <motion.span className="nav-line" layoutId="nav-line" transition={spring} />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="topbar-user">
          <button type="button" className="button-ghost" onClick={() => setSearching(true)}>
            Search <kbd>Ctrl K</kbd>
          </button>
          <button type="button" className="button-ghost theme-toggle" aria-label={themeLabel} title={themeLabel} onClick={toggleTheme}>
            <span className="theme-icon" />
          </button>
          <span className="user-name">{user.name}</span>
          <button type="button" className="button-ghost" onClick={handleLogout}>Log out</button>
        </div>
      </motion.header>
      {/* A new key per page replays the entrance animation. */}
      <motion.main
        key={pathname}
        className="page"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
      >
        {error && <p className="alert" role="alert">{error}</p>}
        <Outlet />
      </motion.main>
      <Assistant />
      {searching && <CommandPalette actions={actions} onClose={() => setSearching(false)} />}
    </>
  );
}
