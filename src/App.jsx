
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock3,
  LoaderCircle,
  MapPin,
  Phone,
  Search,
  Minus,
  Plus,
  Trash2,
  CheckCircle2
} from 'lucide-react';

import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import Footer from './components/Footer';
import AccountPage from './components/AccountPage';
import { useCustomerAuth } from './context/CustomerAuthContext';
import { products, categories } from './data/products';

const gridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09
    }
  }
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 24
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.2, 0.8, 0.2, 1]
    }
  }
};

function Home({ onAdd }) {
  const featured = products.slice(0, 6);

  return (
    <>
      <motion.section
        className="hero"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <div className="hero-copy">
          <span className="eyebrow">
            BAKED FRESH • SERVED HAPPY
          </span>

          <h1>
            Little moments
            <br />
            <em>taste better</em>
            <br />
            with cake.
          </h1>

          <p>
            Handcrafted cakes, flaky pastries and warm breads made with real ingredients and a whole lot of love.
          </p>

          <div className="hero-actions">
            <Link className="primary-btn" to="/menu">
              Explore our menu
              <ArrowRight size={18} />
            </Link>

            <Link className="text-btn" to="/about">
              Our story
            </Link>
          </div>

          <div className="hero-trust">
            <span>★★★★★</span>
            <b>4.9/5</b>
            <small>from 1,200+ happy customers</small>
          </div>
        </div>

        <motion.div
          className="hero-art"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
        >
          <div className="cake-orbit orbit-one"></div>
          <div className="cake-orbit orbit-two"></div>

          <img
            className="hero-photo"
            src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=88"
            alt="Freshly decorated chocolate cake topped with berries"
          />

          <motion.span
            className="floating-sweet sweet-one"
            aria-hidden="true"
            animate={{ y: [0, -10, -5, 2, 0], rotate: [0, 5, 2, -2, 0] }}
            transition={{
              duration: 8.4,
              delay: -2.2,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          >
            🧁
          </motion.span>

          <motion.span
            className="floating-sweet sweet-two"
            aria-hidden="true"
            animate={{ y: [0, 5, 11, 4, 0], rotate: [0, -3, -7, -2, 0] }}
            transition={{
              duration: 9.7,
              delay: -4.5,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          >
            ✦
          </motion.span>

          <motion.div
            className="bakery-bot"
            aria-hidden="true"
            animate={{ y: [0, -6, -2, 1, 0], rotate: [-2, 0, 1.5, 0, -2] }}
            transition={{
              duration: 7.6,
              delay: -1.8,
              repeat: Infinity,
              ease: 'easeInOut'
            }}
          >
            <span className="bot-antenna">
              <i />
            </span>
            <div className="bot-head">
              <span className="bot-ear bot-ear-left" />
              <span className="bot-ear bot-ear-right" />
              <div className="bot-face">
                <i className="bot-eye" />
                <i className="bot-eye" />
                <span className="bot-smile" />
              </div>
            </div>
            <div className="bot-body">
              <span className="bot-badge">SC</span>
              <i className="bot-status" />
            </div>
            <span className="bot-arm bot-arm-left" />
            <span className="bot-arm bot-arm-right" />
            <span className="bot-foot bot-foot-left" />
            <span className="bot-foot bot-foot-right" />
            <span className="bot-caption">CRUMB · 01</span>
          </motion.div>

          <span className="floating-note note-one">
            Made fresh
            <br />
            every morning
          </span>

          <span className="floating-note note-two">
            ♥ 100% handmade
          </span>
        </motion.div>
      </motion.section>

      <motion.section
        className="quick-info"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55 }}
      >
        <div>
          <Clock3 />
          <span>
            <b>Open daily</b>
            <small>8:00 AM – 9:00 PM</small>
          </span>
        </div>

        <div>
          <MapPin />
          <span>
            <b>Visit us</b>
            <small>12 Baker Street, Bengaluru</small>
          </span>
        </div>

        <div>
          <Phone />
          <span>
            <b>Order by phone</b>
            <small>+91 9525665085</small>
          </span>
        </div>
      </motion.section>

      <motion.section
        className="section featured"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.6 }}
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">OUR FAVORITES</span>
            <h2>Made to make you smile.</h2>
          </div>

          <Link className="text-btn" to="/menu">
            View all
            <ArrowRight size={16} />
          </Link>
        </div>

        <motion.div
          className="product-grid"
          variants={gridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
        >
          {featured.map(p => (
            <ProductCard
              key={p.id}
              product={p}
              onAdd={onAdd}
            />
          ))}
        </motion.div>
      </motion.section>

      <motion.section
        className="story-banner"
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65 }}
      >
        <div>
          <span className="eyebrow">WHY SWEET CRUMBS?</span>

          <h2>
            Good ingredients.
            <br />
            <em>Better memories.</em>
          </h2>

          <p>
            We bake in small batches so every loaf, tart and cake reaches you at its happiest and freshest.
          </p>

          <Link className="primary-btn light" to="/about">
            Meet the bakers
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="story-stamp">
          SINCE
          <br />
          <b>2018</b>
          <br />
          ♥
        </div>
      </motion.section>

      <motion.section
        className="reviews section"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6 }}
      >
        <div className="section-heading centered">
          <div>
            <span className="eyebrow">CUSTOMER LOVE</span>
            <h2>Sweet words from our table.</h2>
          </div>
        </div>

        <div className="review-grid">
          {[
            [
              '“The chocolate cake was absolutely dreamy. Soft, rich and not too sweet!”',
              'Priya S.'
            ],
            [
              '“My go-to place for weekend croissants. They taste like a little Paris.”',
              'Arjun M.'
            ],
            [
              '“Beautiful presentation and even better taste. The whole family loved it.”',
              'Neha R.'
            ]
          ].map(([quote, name]) => (
            <div className="review" key={name}>
              <div className="stars">★★★★★</div>
              <p>{quote}</p>
              <b>{name}</b>
            </div>
          ))}
        </div>
      </motion.section>
    </>
  );
}

function Menu({ onAdd }) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(
    () =>
      products.filter(
        p =>
          (category === 'All' || p.category === category) &&
          (p.name + p.description)
            .toLowerCase()
            .includes(search.toLowerCase())
      ),
    [category, search]
  );

  return (
    <main className="page">
      <div className="page-hero">
        <span className="eyebrow">THE BAKERY MENU</span>
        <h1>
          Pick your <em>favorite.</em>
        </h1>
        <p>
          Everything is baked fresh in small batches, all day long.
        </p>
      </div>

      <div className="menu-toolbar">
        <div className="categories">
          {categories.map(c => (
            <button
              className={category === c ? 'active' : ''}
              onClick={() => setCategory(c)}
              key={c}
            >
              {c}
            </button>
          ))}
        </div>

        <label className="search">
          <Search size={18} />

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search treats..."
          />
        </label>
      </div>

      <motion.div
        className="product-grid menu-grid"
        variants={gridVariants}
        initial="hidden"
        animate="visible"
      >
        {filtered.map(p => (
          <ProductCard
            key={p.id}
            product={p}
            onAdd={onAdd}
          />
        ))}
      </motion.div>

      {!filtered.length && (
        <div className="empty">
          <span>🍪</span>
          <h2>No treats found</h2>
          <p>Try another search or category.</p>
        </div>
      )}
    </main>
  );
}

function About() {
  return (
    <main className="page about-page">
      <div className="page-hero">
        <span className="eyebrow">OUR STORY</span>

        <h1>
          Baked with a little
          <br />
          <em>extra heart.</em>
        </h1>

        <p>
          Sweet Crumbs started with one oven, two bakers and a dream to make everyday celebrations taste special.
        </p>
      </div>

      <div className="about-content">
        <div className="about-visual">
          <div className="big-cookie">🍰</div>
          <span>
            Small batch
            <br />
            big love
          </span>
        </div>

        <div>
          <span className="eyebrow">FROM OUR KITCHEN</span>

          <h2>
            We believe the best things are made slowly.
          </h2>

          <p>
            From cracking the first egg in the morning to pulling the last golden loaf from the oven, we keep our process simple and our ingredients honest.
          </p>

          <p>
            Our cakes are finished by hand, our breads are baked throughout the day, and every order is packed with care.
          </p>

          <div className="values">
            <div>
              <b>01</b>
              <span>Real ingredients</span>
            </div>

            <div>
              <b>02</b>
              <span>Fresh every day</span>
            </div>

            <div>
              <b>03</b>
              <span>Made by hand</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function Contact() {
  return (
    <main className="page">
      <div className="page-hero">
        <span className="eyebrow">COME SAY HELLO</span>

        <h1>
          Let's make something
          <br />
          <em>delicious.</em>
        </h1>

        <p>
          Questions, custom cakes or just craving something sweet? We are here.
        </p>
      </div>

      <div className="contact-grid">
        <div className="contact-card">
          <MapPin />
          <h3>Visit the bakery</h3>
          <p>
            12 Baker Street
            <br />
            Indiranagar, Bengaluru
            <br />
            Karnataka 560038
          </p>
        </div>

        <div className="contact-card">
          <Phone />
          <h3>Call or WhatsApp</h3>
          <p>
            +91 98765 43210
            <br />
            Mon–Sun, 8 AM–9 PM
          </p>
        </div>

        <div className="contact-card">
          <Clock3 />
          <h3>Opening hours</h3>
          <p>
            Monday–Sunday
            <br />
            8:00 AM – 9:00 PM
          </p>
        </div>
      </div>

      <form
        className="contact-form"
        onSubmit={e => {
          e.preventDefault();
          alert('Thanks! We will get back to you soon.');
        }}
      >
        <h2>Send us a message</h2>

        <div className="form-row">
          <input
            required
            placeholder="Your name"
          />

          <input
            required
            type="email"
            placeholder="Email address"
          />
        </div>

        <input placeholder="Phone number" />

        <textarea
          required
          rows="5"
          placeholder="How can we help?"
        ></textarea>

        <button className="primary-btn" type="submit">
          Send message
          <ArrowRight size={18} />
        </button>
      </form>
    </main>
  );
}

function Cart({ cart, setCart }) {
  const navigate = useNavigate();

  const update = (id, delta) =>
    setCart(c =>
      c.map(i =>
        i.id === id
          ? { ...i, qty: Math.max(1, i.qty + delta) }
          : i
      )
    );

  const remove = id =>
    setCart(c => c.filter(i => i.id !== id));

  const subtotal = cart.reduce(
    (s, i) => s + i.price * i.qty,
    0
  );

  const delivery = subtotal
    ? subtotal >= 999
      ? 0
      : 49
    : 0;

  const total = subtotal + delivery;

  return (
    <main className="page cart-page">
      <div className="page-hero compact">
        <span className="eyebrow">YOUR BAG</span>
        <h1>
          Freshly picked for <em>you.</em>
        </h1>
      </div>

      {!cart.length ? (
        <div className="empty cart-empty">
          <span>🛍️</span>
          <h2>Your bag is empty</h2>
          <p>Something delicious is waiting for you.</p>

          <Link className="primary-btn" to="/menu">
            Browse the menu
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            <AnimatePresence initial={false}>
            {cart.map(i => (
              <motion.div
                className="cart-item"
                key={i.id}
                layout
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18, transition: { duration: 0.18 } }}
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              >
                <div className="cart-icon">{i.emoji}</div>

                <div className="cart-main">
                  <span className="pill">{i.category}</span>
                  <h3>{i.name}</h3>
                  <p>₹{i.price} each</p>
                </div>

                <div className="qty">
                  <button onClick={() => update(i.id, -1)}>
                    <Minus size={15} />
                  </button>

                  <AnimatePresence mode="wait" initial={false}>
                    <motion.b
                      key={i.qty}
                      initial={{ y: 8, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -8, opacity: 0 }}
                      transition={{ duration: 0.16 }}
                    >
                      {i.qty}
                    </motion.b>
                  </AnimatePresence>

                  <button onClick={() => update(i.id, 1)}>
                    <Plus size={15} />
                  </button>
                </div>

                <strong>₹{i.price * i.qty}</strong>

                <button
                  className="delete"
                  onClick={() => remove(i.id)}
                >
                  <Trash2 size={18} />
                </button>
              </motion.div>
            ))}
            </AnimatePresence>
          </div>

          <aside className="summary">
            <h2>Order summary</h2>

            <div>
              <span>Subtotal</span>
              <b>₹{subtotal}</b>
            </div>

            <div>
              <span>Delivery</span>
              <b>{delivery ? '₹49' : 'FREE'}</b>
            </div>

            <hr />

            <div className="total">
              <span>Total</span>
              <b>₹{total}</b>
            </div>

            <button
              className="primary-btn full"
              onClick={() => navigate('/checkout')}
            >
              Continue to checkout
              <ArrowRight size={18} />
            </button>

            <small>
              Free delivery on orders above ₹999
            </small>
          </aside>
        </div>
      )}
    </main>
  );
}

function Checkout({ cart, setCart, customer }) {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const subtotal = cart.reduce(
    (s, i) => s + i.price * i.qty,
    0
  );

  const total = subtotal + (subtotal ? (subtotal >= 999 ? 0 : 49) : 0);

  const loadRazorpay = () =>
    new Promise((resolve, reject) => {
      if (window.Razorpay) return resolve();

      const script = document.createElement('script');

      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = resolve;

      script.onerror = () =>
        reject(new Error('Could not load Razorpay checkout.'));

      document.body.appendChild(script);
    });

  const handlePayment = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      await loadRazorpay();

      const api =
        import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

      const form = new FormData(e.currentTarget);

      const deliveryCustomer = {
        name: form.get('name'),
        phone: form.get('phone'),
        address: form.get('address'),
        city: form.get('city'),
        pincode: form.get('pincode')
      };

      const response = await fetch(`${api}/orders/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          customer: deliveryCustomer,
          items: cart.map(i => ({
            id: i.id,
            qty: i.qty
          }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not create order.');
      }

      const payment = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Sweet Crumbs Bakery',
        description: 'Bakery order',
        order_id: data.razorpayOrderId,

        prefill: {
          name: deliveryCustomer.name,
          contact: deliveryCustomer.phone
        },

        notes: {
          bakery_order_id: String(data.orderId)
        },

        theme: {
          color: '#c85d3f'
        },

        handler: async (result) => {
          try {
            const verify = await fetch(`${api}/orders/verify`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                orderId: data.orderId,
                ...result
              })
            });

            const verified = await verify.json();

            if (!verify.ok || !verified.success) {
              throw new Error(
                verified.message || 'Payment verification failed.'
              );
            }

            setDone(true);
          } catch (err) {
            setError(err.message);
          } finally {
            setBusy(false);
          }
        },

        modal: {
          ondismiss: () => setBusy(false)
        }
      });

      payment.on('payment.failed', (response) => {
        setError(
          response.error?.description ||
          'Payment failed. Please try again.'
        );

        setBusy(false);
      });

      payment.open();

    } catch (err) {
      setError(err.message || 'Something went wrong.');
      setBusy(false);
    }
  };

  if (done) {
    return (
      <main className="page">
        <motion.div
          className="success"
          initial={{ opacity: 0, scale: 0.88, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 180, damping: 18 }}
        >
          <motion.div
            className="success-icon"
            initial={{ scale: 0.6, rotate: -18 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.12, type: 'spring', stiffness: 220 }}
          >
            <CheckCircle2 size={64} />
          </motion.div>

          <h1>Payment successful!</h1>

          <p>
            Your bakery order has been received and payment verified.
            We’ll call you shortly to confirm delivery.
          </p>

          <Link
            className="primary-btn"
            to="/"
            onClick={() => setCart([])}
          >
            Back to home
          </Link>
        </motion.div>
      </main>
    );
  }

  if (!cart.length) {
    return (
      <main className="page">
        <div className="empty cart-empty">
          <span>🛍️</span>
          <h2>Your bag is waiting</h2>
          <p>Add something delicious before checking out.</p>
          <Link className="primary-btn" to="/menu">
            Browse the menu
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page checkout">
      <div className="page-hero compact">
        <span className="eyebrow">SECURE CHECKOUT</span>

        <h1>
          Almost <em>there.</em>
        </h1>

        <p>
          Complete your details and pay securely with Razorpay.
        </p>
      </div>

      <form
        className="checkout-form"
        key={customer?.id || 'guest'}
        onSubmit={handlePayment}
      >
        <div>
          <h2>Delivery details</h2>

          <input
            autoComplete="name"
            defaultValue={customer?.name || ''}
            name="name"
            required
            placeholder="Full name"
          />

          <input
            autoComplete="tel"
            defaultValue={customer?.phone || ''}
            name="phone"
            required
            placeholder="Phone number"
          />

          <input
            autoComplete="street-address"
            defaultValue={customer?.address || ''}
            name="address"
            required
            placeholder="Delivery address"
          />

          <div className="form-row">
            <input
              autoComplete="address-level2"
              defaultValue={customer?.city || ''}
              name="city"
              required
              placeholder="City"
            />

            <input
              autoComplete="postal-code"
              defaultValue={customer?.pincode || ''}
              name="pincode"
              required
              placeholder="Pincode"
            />
          </div>

          <div className="secure-note">
            🔒 Your payment is processed securely by Razorpay.
            Card/UPI details are never stored by Sweet Crumbs.
          </div>

          {error && (
            <div className="error-box">
              {error}
            </div>
          )}

          <button
            className="primary-btn full"
            disabled={busy}
          >
            {busy
              ? <><motion.span
                  className="loading-icon"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                ><LoaderCircle size={18} /></motion.span> Opening secure payment…</>
              : `Pay ₹${total} securely`}
          </button>
        </div>

        <div className="mini-summary">
          <h2>Your order</h2>

          {cart.map(i => (
            <div key={i.id}>
              <span>
                {i.emoji} {i.name} × {i.qty}
              </span>

              <b>₹{i.price * i.qty}</b>
            </div>
          ))}

          <hr />

          <div>
            <span>Delivery</span>

            <b>
              {total - subtotal ? '₹49' : 'FREE'}
            </b>
          </div>

          <div className="total">
            <span>Total</span>
            <b>₹{total}</b>
          </div>
        </div>
      </form>
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const {
    customer,
    isLoading: isAuthLoading,
    authError,
    clearAuthError,
    register,
    login,
    sendOtp,
    resendOtp,
    loginWithOtp,
    updateProfile,
    logout
  } = useCustomerAuth();
  const [cart, setCart] = useState(() =>
    JSON.parse(localStorage.getItem('sweet-crumbs-cart') || '[]')
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  }, [location.pathname, shouldReduceMotion]);

  useEffect(
    () =>
      localStorage.setItem(
        'sweet-crumbs-cart',
        JSON.stringify(cart)
      ),
    [cart]
  );

  const add = product =>
    setCart(c => {
      const found = c.find(i => i.id === product.id);

      return found
        ? c.map(i =>
          i.id === product.id
            ? { ...i, qty: i.qty + 1 }
            : i
        )
        : [...c, { ...product, qty: 1 }];
    });

  const count = cart.reduce(
    (s, i) => s + i.qty,
    0
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Navbar cartCount={count} isAuthenticated={Boolean(customer)} />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            className="route-transition"
            key={location.pathname}
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -8 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.24 }}
          >
            <Routes location={location}>
              <Route
                path="/"
                element={<Home onAdd={add} />}
              />

              <Route
                path="/menu"
                element={<Menu onAdd={add} />}
              />

              <Route
                path="/about"
                element={<About />}
              />

              <Route
                path="/contact"
                element={<Contact />}
              />

              <Route
                path="/cart"
                element={<Cart cart={cart} setCart={setCart} />}
              />

              <Route
                path="/checkout"
                element={<Checkout cart={cart} setCart={setCart} customer={customer} />}
              />

              <Route
                path="/login"
                element={
                  <AccountPage
                    mode="login"
                    customer={customer}
                    isLoading={isAuthLoading}
                    authError={authError}
                    clearAuthError={clearAuthError}
                    register={register}
                    login={login}
                    sendOtp={sendOtp}
                    resendOtp={resendOtp}
                    loginWithOtp={loginWithOtp}
                    updateProfile={updateProfile}
                    logout={logout}
                  />
                }
              />

              <Route
                path="/register"
                element={
                  <AccountPage
                    mode="register"
                    customer={customer}
                    isLoading={isAuthLoading}
                    authError={authError}
                    clearAuthError={clearAuthError}
                    register={register}
                    login={login}
                    sendOtp={sendOtp}
                    resendOtp={resendOtp}
                    loginWithOtp={loginWithOtp}
                    updateProfile={updateProfile}
                    logout={logout}
                  />
                }
              />

              <Route
                path="/account"
                element={
                  <AccountPage
                    mode="account"
                    customer={customer}
                    isLoading={isAuthLoading}
                    authError={authError}
                    clearAuthError={clearAuthError}
                    register={register}
                    login={login}
                    sendOtp={sendOtp}
                    resendOtp={resendOtp}
                    loginWithOtp={loginWithOtp}
                    updateProfile={updateProfile}
                    logout={logout}
                  />
                }
              />
            </Routes>
          </motion.div>
        </AnimatePresence>

        <Footer />
      </div>
    </MotionConfig>
  );
}
