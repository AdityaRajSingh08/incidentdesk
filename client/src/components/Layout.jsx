import { motion } from 'motion/react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { spring } from './animations.js';
import { Assistant } from './Assistant.jsx';
import { Brand } from './Brand.jsx';

const LINKS = [
  { to: '/', label: 'Dashboard' },
  { to: '/incidents', label: 'Incidents' },
];

export function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [error, setError] = useState('');

  async function handleLogout() {
    setError('');
    try {
      await logout();
    } catch (err) {
      setError(err.message);
    }
  }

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
    </>
  );
}
