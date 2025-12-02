import React from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <a href="/" style={styles.logo}>
          Ticket Sales Platform
        </a>
        <div style={styles.links}>
          <a href="/" style={styles.link}>
            Events
          </a>
          {user ? (
            <>
              {user.role === 'host' && (
                <a href="/host/dashboard" style={styles.link}>
                  My Events
                </a>
              )}
              {user.role === 'buyer' && (
                <a href="/my-tickets" style={styles.link}>
                  My Tickets
                </a>
              )}
              <span style={styles.user}>Hi, {user.full_name}</span>
              <button onClick={logout} style={styles.button}>
                Logout
              </button>
            </>
          ) : (
            <>
              <a href="/login" style={styles.link}>
                Login
              </a>
              <a href="/register" style={styles.button}>
                Sign Up
              </a>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    backgroundColor: '#2c3e50',
    padding: '1rem 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 1rem',
  },
  logo: {
    color: 'white',
    fontSize: '1.5rem',
    fontWeight: 'bold' as const,
    textDecoration: 'none',
  },
  links: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
  },
  link: {
    color: 'white',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    transition: 'background-color 0.3s',
  },
  user: {
    color: '#ecf0f1',
    padding: '0.5rem',
  },
  button: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-block',
  },
};

export default Navbar;
