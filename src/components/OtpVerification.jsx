import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, LoaderCircle, MessageSquareText, RefreshCw } from 'lucide-react';

const CODE_LENGTH = 6;

export default function OtpVerification({
  phone,
  purpose,
  error,
  busy,
  onBack,
  onResend,
  onVerify
}) {
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [resending, setResending] = useState(false);
  const [codeError, setCodeError] = useState('');
  const inputs = useRef([]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      return undefined;
    }

    const timer = window.setTimeout(
      () => setSecondsLeft(seconds => seconds - 1),
      1000
    );

    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const updateCode = (index, input) => {
    const digits = input.replace(/\D/g, '');

    if (digits.length > 1) {
      const pastedCode = digits.slice(0, CODE_LENGTH);
      setCode(pastedCode);
      setCodeError('');
      inputs.current[Math.min(pastedCode.length, CODE_LENGTH - 1)]?.focus();
      return;
    }

    const nextCode = code.split('');
    nextCode[index] = digits;
    const nextValue = nextCode.join('').slice(0, CODE_LENGTH);
    setCode(nextValue);
    setCodeError('');

    if (digits && index < CODE_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handlePaste = event => {
    const pastedCode = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, CODE_LENGTH);

    if (!pastedCode) {
      return;
    }

    event.preventDefault();
    setCode(pastedCode);
    setCodeError('');
    inputs.current[Math.min(pastedCode.length, CODE_LENGTH - 1)]?.focus();
  };

  const handleKeyDown = (event, index) => {
    if (event.key === 'Backspace' && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      inputs.current[index - 1]?.focus();
    }

    if (event.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleSubmit = event => {
    event.preventDefault();

    if (code.length !== CODE_LENGTH) {
      setCodeError('Enter all six digits to continue.');
      inputs.current[Math.min(code.length, CODE_LENGTH - 1)]?.focus();
      return;
    }

    setCodeError('');
    onVerify(code);
  };

  const handleResend = async () => {
    setResending(true);

    try {
      const sent = await onResend();

      if (sent) {
        setSecondsLeft(30);
        setCode('');
        setCodeError('');
        inputs.current[0]?.focus();
      }
    } finally {
      setResending(false);
    }
  };

  const maskedPhone = phone.replace(/\d(?=\d{4})/g, '•');

  return (
    <motion.section
      className="otp-stage"
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -18 }}
      transition={{ duration: 0.28 }}
    >
      <button className="otp-back" onClick={onBack} type="button">
        <ArrowLeft size={16} />
        {purpose === 'registration' ? 'Back to details' : 'Change number'}
      </button>

      <div className="otp-stage-heading">
        <motion.span
          className="otp-stage-icon"
          animate={{ y: [0, -4, 0], rotate: [0, -4, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <MessageSquareText size={23} />
        </motion.span>
        <span className="eyebrow">MOBILE VERIFICATION</span>
        <h2>Check your messages</h2>
        <p>
          Enter the six-digit code sent to <strong>{maskedPhone}</strong>.
          The code expires in five minutes.
        </p>
      </div>

      <form className="otp-form" onSubmit={handleSubmit}>
        <div className="otp-inputs" role="group" aria-label="Six-digit verification code">
          {Array.from({ length: CODE_LENGTH }, (_, index) => (
            <motion.input
              key={index}
              ref={element => {
                inputs.current[index] = element;
              }}
              aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              autoFocus={index === 0}
              inputMode="numeric"
              maxLength={CODE_LENGTH}
              onChange={event => updateCode(index, event.target.value)}
              onKeyDown={event => handleKeyDown(event, index)}
              onPaste={handlePaste}
              type="text"
              value={code[index] || ''}
              initial={{ opacity: 0, scale: 0.75, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: index * 0.045, type: 'spring', stiffness: 280, damping: 20 }}
              whileFocus={{ scale: 1.07 }}
            />
          ))}
        </div>

        {(codeError || error) && (
          <div className="error-box otp-error" role="alert">
            {codeError || error}
          </div>
        )}

        <motion.button
          className="primary-btn full otp-verify-button"
          disabled={busy}
          whileTap={{ scale: 0.98 }}
          type="submit"
        >
          {busy ? (
            <>
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
              >
                <LoaderCircle size={18} />
              </motion.span>
              Verifying code…
            </>
          ) : (
            <>
              Verify and continue
              <Check size={17} />
            </>
          )}
        </motion.button>
      </form>

      <div className="otp-resend">
        {secondsLeft > 0 ? (
          <span aria-live="polite">
            Resend code in <strong>00:{String(secondsLeft).padStart(2, '0')}</strong>
          </span>
        ) : (
          <button
            disabled={resending || busy}
            onClick={handleResend}
            type="button"
          >
            <RefreshCw size={14} />
            {resending ? 'Sending another code…' : 'Resend code'}
          </button>
        )}
      </div>
    </motion.section>
  );
}
