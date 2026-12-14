import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BadgeCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  LogOut,
  MessageSquareText,
  Sparkles,
  UserRound
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import OtpVerification from './OtpVerification';

export default function AccountPage({
  mode,
  customer,
  isLoading,
  authError,
  clearAuthError,
  register,
  login,
  sendOtp,
  resendOtp,
  loginWithOtp,
  updateProfile,
  logout
}) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loginMethod, setLoginMethod] = useState('password');
  const [pendingOtp, setPendingOtp] = useState(null);
  const [authDraft, setAuthDraft] = useState({});

  useEffect(() => {
    if (!isLoading && customer && mode !== 'account') {
      navigate('/account', { replace: true });
    }

    if (!isLoading && !customer && mode === 'account') {
      navigate('/login', { replace: true });
    }
  }, [customer, isLoading, mode, navigate]);

  const handleAuthentication = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    clearAuthError();

    const form = new FormData(event.currentTarget);
    const details = Object.fromEntries(form.entries());

    if (mode === 'register') {
      if (details.password !== details.confirmPassword) {
        setError('Your passwords do not match.');
        setBusy(false);
        return;
      }

      delete details.confirmPassword;
    } else if (loginMethod === 'phone') {
      delete details.email;
      delete details.password;
    }

    try {
      if (mode === 'register') {
        await sendOtp({ phone: details.phone, purpose: 'registration' });
        setAuthDraft(details);
        setPendingOtp({
          phone: details.phone,
          purpose: 'registration',
          details
        });
      } else if (loginMethod === 'phone') {
        await sendOtp({ phone: details.phone, purpose: 'login' });
        setAuthDraft(details);
        setPendingOtp({
          phone: details.phone,
          purpose: 'login'
        });
      } else {
        await login(details);
        navigate('/account', { replace: true });
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleOtpVerify = async otp => {
    if (!pendingOtp) {
      return;
    }

    setBusy(true);
    setError('');
    clearAuthError();

    try {
      if (pendingOtp.purpose === 'registration') {
        await register({ ...pendingOtp.details, otp });
      } else {
        await loginWithOtp({ phone: pendingOtp.phone, otp });
      }

      navigate('/account', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleOtpResend = async () => {
    if (!pendingOtp) {
      return false;
    }

    setError('');
    clearAuthError();

    try {
      await resendOtp({
        phone: pendingOtp.phone,
        purpose: pendingOtp.purpose
      });
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  };

  const handleProfileUpdate = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    clearAuthError();

    const form = new FormData(event.currentTarget);
    const details = Object.fromEntries(form.entries());

    try {
      await updateProfile(details);
      setNotice('Your delivery details have been saved.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    setError('');

    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) {
    return (
      <main className="page account-page">
        <div className="account-loading" role="status">
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
          >
            <Sparkles size={24} />
          </motion.span>
          <span>Warming up your account…</span>
        </div>
      </main>
    );
  }

  if (mode === 'account' && customer) {
    return (
      <main className="page account-page">
        <div className="page-hero compact">
          <span className="eyebrow">YOUR SWEET CRUMBS ACCOUNT</span>
          <h1>
            Hello, <em>{customer.name.split(' ')[0]}.</em>
          </h1>
          <p>Keep your contact and delivery details ready for your next treat.</p>
        </div>

        <motion.section
          className="account-dashboard"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="account-dashboard-heading">
            <div className="account-avatar" aria-hidden="true">
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="eyebrow">ACCOUNT DETAILS</span>
              <h2>{customer.name}</h2>
              <p>{customer.email}</p>
            </div>
            <button
              className="account-logout"
              disabled={busy}
              onClick={handleLogout}
              type="button"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>

          <form className="account-form" onSubmit={handleProfileUpdate}>
            <h3>Contact & delivery details</h3>

            <div className="form-row">
              <label>
                Full name
                <input
                  autoComplete="name"
                  defaultValue={customer.name}
                  maxLength="80"
                  name="name"
                  required
                />
              </label>

              <label>
                Phone number
                <span className="verified-phone">
                  <input
                    autoComplete="tel"
                    defaultValue={customer.phone}
                    disabled
                    maxLength="20"
                    name="phone"
                    type="tel"
                  />
                  {customer.phoneVerified && (
                    <span className="verified-phone-badge">
                      <BadgeCheck size={15} />
                      Verified
                    </span>
                  )}
                </span>
              </label>
            </div>

            <label>
              Street address
              <input
                autoComplete="street-address"
                defaultValue={customer.address}
                maxLength="200"
                name="address"
                placeholder="House number and street"
              />
            </label>

            <div className="form-row">
              <label>
                City
                <input
                  autoComplete="address-level2"
                  defaultValue={customer.city}
                  maxLength="80"
                  name="city"
                  placeholder="Your city"
                />
              </label>

              <label>
                Pincode
                <input
                  autoComplete="postal-code"
                  defaultValue={customer.pincode}
                  maxLength="12"
                  name="pincode"
                  placeholder="Delivery pincode"
                />
              </label>
            </div>

            {error && <div className="error-box" role="alert">{error}</div>}
            {notice && <div className="account-success" role="status">{notice}</div>}

            <button className="primary-btn" disabled={busy} type="submit">
              {busy ? 'Saving details…' : 'Save my details'}
            </button>
            <Link className="account-checkout-link" to="/checkout">
              Go to checkout
            </Link>
          </form>
        </motion.section>
      </main>
    );
  }

  const isRegister = mode === 'register';
  const formError = error || authError;

  return (
    <main className="page account-page">
      <motion.section
        className="account-shell"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <aside className="account-welcome">
          <span className="account-welcome-icon">
            <Sparkles size={20} />
          </span>
          <span className="eyebrow">A LITTLE MORE PERSONAL</span>
          <h1>
            Your next
            <br />
            <em>sweet moment</em>
            <br />
            starts here.
          </h1>
          <p>
            Sign in to keep your delivery details close and make checkout a
            little easier.
          </p>
          <div className="account-perks">
            <span><CheckCircle2 size={17} /> Your details, ready when you are</span>
            <span><LockKeyhole size={17} /> Password protected account</span>
            <span><UserRound size={17} /> Guest checkout still available</span>
          </div>
          <span className="account-decoration" aria-hidden="true">🧁</span>
        </aside>

        <div className="account-panel">
          {!pendingOtp && (
            <nav className="account-tabs" aria-label="Account options">
              <Link
                aria-current={!isRegister ? 'page' : undefined}
                className={!isRegister ? 'active' : ''}
                to="/login"
              >
                Sign in
              </Link>
              <Link
                aria-current={isRegister ? 'page' : undefined}
                className={isRegister ? 'active' : ''}
                to="/register"
              >
                Create account
              </Link>
            </nav>
          )}

          <AnimatePresence mode="wait" initial={false}>
            {pendingOtp ? (
              <OtpVerification
                key="otp-verification"
                busy={busy}
                error={formError}
                onBack={() => {
                  setPendingOtp(null);
                  setError('');
                  clearAuthError();
                }}
                onResend={handleOtpResend}
                onVerify={handleOtpVerify}
                phone={pendingOtp.phone}
                purpose={pendingOtp.purpose}
              />
            ) : (
              <motion.div
                key="account-form"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.22 }}
              >
                <div className="account-form-heading">
                  <span className="account-form-icon">
                    {isRegister ? <Sparkles size={20} /> : <UserRound size={20} />}
                  </span>
                  <span className="eyebrow">
                    {isRegister ? 'JOIN OUR BAKERY' : 'WELCOME BACK'}
                  </span>
                  <h2>
                    {isRegister ? 'Create your account' : 'Sign in to your account'}
                  </h2>
                  <p>
                    {isRegister
                      ? 'A few details now make your next order easier.'
                      : 'Your favorite bakery is just a sign-in away.'}
                  </p>
                </div>

                {!isRegister && (
                  <div
                    className="login-method-tabs"
                    role="tablist"
                    aria-label="Sign-in method"
                  >
                    <button
                      aria-selected={loginMethod === 'password'}
                      className={loginMethod === 'password' ? 'active' : ''}
                      onClick={() => {
                        setLoginMethod('password');
                        setError('');
                        clearAuthError();
                      }}
                      role="tab"
                      type="button"
                    >
                      <LockKeyhole size={15} />
                      Password
                    </button>
                    <button
                      aria-selected={loginMethod === 'phone'}
                      className={loginMethod === 'phone' ? 'active' : ''}
                      onClick={() => {
                        setLoginMethod('phone');
                        setError('');
                        clearAuthError();
                      }}
                      role="tab"
                      type="button"
                    >
                      <MessageSquareText size={15} />
                      Phone OTP
                    </button>
                  </div>
                )}

                <form className="account-form" onSubmit={handleAuthentication}>
                  {isRegister && (
                    <>
                      <label>
                        Full name
                        <input
                          autoComplete="name"
                          defaultValue={authDraft.name || ''}
                          maxLength="80"
                          name="name"
                          placeholder="Your full name"
                          required
                        />
                      </label>
                      <label>
                        Phone number
                        <input
                          autoComplete="tel"
                          defaultValue={authDraft.phone || ''}
                          maxLength="20"
                          name="phone"
                          placeholder="+91 98765 43210"
                          required
                          type="tel"
                        />
                      </label>
                    </>
                  )}

                  {!isRegister && loginMethod === 'phone' && (
                    <label>
                      Mobile number
                      <input
                        autoComplete="tel"
                        defaultValue={authDraft.phone || ''}
                        maxLength="20"
                        name="phone"
                        placeholder="+91 98765 43210"
                        required
                        type="tel"
                      />
                    </label>
                  )}

                  {(isRegister || loginMethod === 'password') && (
                    <>
                      <label>
                        Email address
                        <input
                          autoComplete="email"
                          defaultValue={authDraft.email || ''}
                          maxLength="254"
                          name="email"
                          placeholder="you@example.com"
                          required
                          type="email"
                        />
                      </label>

                      <label>
                        Password
                        <span className="password-field">
                          <input
                            autoComplete={isRegister ? 'new-password' : 'current-password'}
                            defaultValue={authDraft.password || ''}
                            maxLength="72"
                            minLength="8"
                            name="password"
                            placeholder={isRegister ? 'At least 8 characters' : 'Your password'}
                            required
                            type={showPassword ? 'text' : 'password'}
                          />
                          <button
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword(visible => !visible)}
                            type="button"
                          >
                            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                          </button>
                        </span>
                      </label>

                      {isRegister && (
                        <label>
                          Confirm password
                          <input
                            autoComplete="new-password"
                            defaultValue={authDraft.password || ''}
                            maxLength="72"
                            minLength="8"
                            name="confirmPassword"
                            placeholder="Enter your password again"
                            required
                            type={showPassword ? 'text' : 'password'}
                          />
                        </label>
                      )}
                    </>
                  )}

                  {formError && (
                    <div className="error-box" role="alert">{formError}</div>
                  )}

                  <button className="primary-btn full" disabled={busy} type="submit">
                    {busy
                      ? (isRegister || loginMethod === 'phone'
                        ? 'Sending verification code…'
                        : 'Signing you in…')
                      : (isRegister
                        ? 'Verify my number'
                        : (loginMethod === 'phone' ? 'Send sign-in code' : 'Sign in'))}
                    {!busy && (loginMethod === 'phone' && !isRegister
                      ? <MessageSquareText size={17} />
                      : <Sparkles size={17} />)}
                  </button>
                </form>

                <p className="account-privacy">
                  {isRegister
                    ? 'We’ll verify your mobile before creating your account. Your password stays private.'
                    : loginMethod === 'phone'
                      ? 'We’ll only send a code if this number matches an account.'
                      : 'No account yet?'}{' '}
                  {!isRegister && <Link to="/register">Create one here</Link>}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.section>
    </main>
  );
}
