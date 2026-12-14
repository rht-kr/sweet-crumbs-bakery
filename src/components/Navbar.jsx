import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  House,
  Mail,
  Menu,
  ShoppingBag,
  Store,
  UtensilsCrossed,
  UserRound,
  X
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';

const navigation = [
  { to: '/', label: 'Home', Icon: House, end: true },
  { to: '/menu', label: 'Menu', Icon: UtensilsCrossed },
  { to: '/about', label: 'About', Icon: Store },
  { to: '/contact', label: 'Contact', Icon: Mail }
];

export default function Navbar({ cartCount, isAuthenticated }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const accountActive = ['/account', '/login', '/register'].includes(location.pathname);
  const accountPath = isAuthenticated ? '/account' : '/login';

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={() => setOpen(false)}>
        <span className="brand-mark">SC</span>
        <span>
          <strong>Sweet Crumbs</strong>
          <small>BAKERY & CAFE</small>
        </span>
      </Link>

      <motion.button
        className="menu-toggle"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        whileTap={{ scale: 0.9 }}
        type="button"
      >
        {open ? <X /> : <Menu />}
      </motion.button>

      <nav
        className={open ? 'nav-links open' : 'nav-links'}
        aria-label="Main navigation"
      >
        {navigation.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-tab${isActive ? ' active' : ''}`}
            onClick={() => setOpen(false)}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    className="nav-active-tab"
                    layoutId="active-nav-tab"
                    transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                  />
                )}
                <Icon className="nav-tab-icon" size={16} aria-hidden="true" />
                <span className="nav-label">{label}</span>
              </>
            )}
          </NavLink>
        ))}

        <NavLink
          to={accountPath}
          className={() => `nav-tab${accountActive ? ' active' : ''}`}
          onClick={() => setOpen(false)}
        >
          {() => (
            <>
              {accountActive && (
                <motion.span
                  className="nav-active-tab"
                  layoutId="active-nav-tab"
                  transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                />
              )}
              <UserRound className="nav-tab-icon" size={16} aria-hidden="true" />
              <span className="nav-label">{isAuthenticated ? 'Account' : 'Sign in'}</span>
            </>
          )}
        </NavLink>

        <NavLink
          to="/cart"
          className={({ isActive }) => `cart-link${isActive ? ' active' : ''}`}
          onClick={() => setOpen(false)}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  className="nav-active-tab"
                  layoutId="active-nav-tab"
                  transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                />
              )}
              <ShoppingBag className="nav-tab-icon" size={16} aria-hidden="true" />
              <span className="cart-label">Cart</span>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  className="cart-count"
                  key={cartCount}
                  initial={{ scale: 0.55, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.55, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                >
                  {cartCount}
                </motion.span>
              </AnimatePresence>
            </>
          )}
        </NavLink>
      </nav>
    </header>
  );
}