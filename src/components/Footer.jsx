import { Link } from 'react-router-dom';
export default function Footer() {
  return (
    <footer className="footer">
      <div><div className="footer-brand">Sweet Crumbs</div><p>Freshly baked. Made with love. Every single day.</p></div>
      <div className="footer-links"><Link to="/">Home</Link><Link to="/menu">Menu</Link><Link to="/about">About</Link><Link to="/contact">Contact</Link></div>
      <div className="copyright">© {new Date().getFullYear()} Sweet Crumbs Bakery</div>
    </footer>
  );
}