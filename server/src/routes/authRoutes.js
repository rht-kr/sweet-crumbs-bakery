import bcrypt from 'bcryptjs';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { Customer } from '../models/Customer.js';
import { requireCustomer } from '../middleware/requireCustomer.js';
import {
  isMsg91Configured,
  normalizePhoneNumber,
  resendMsg91Otp,
  sendMsg91Otp,
  verifyMsg91Otp
} from '../services/msg91Otp.js';

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const otpPattern = /^\d{6}$/;
const sessionCookieName = 'sweetCrumbsSession';
const sessionDuration = 7 * 24 * 60 * 60 * 1000;
const otpIpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many verification requests. Please try again later.' }
});
const otpPhoneLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  keyGenerator: req => String(req.body?.phone || '').replace(/\D/g, ''),
  skip: req => !String(req.body?.phone || '').replace(/\D/g, ''),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many codes requested for this number. Try again later.' }
});
const otpVerifyIpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many verification attempts. Please try again later.' }
});
const otpVerifyPhoneLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  keyGenerator: req => String(req.body?.phone || '').replace(/\D/g, ''),
  skip: req => !String(req.body?.phone || '').replace(/\D/g, ''),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many code attempts for this number. Try again later.' }
});

function sessionCookieOptions(includeMaxAge = true) {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth'
  };

  if (includeMaxAge) {
    options.maxAge = sessionDuration;
  }

  return options;
}

function clearSessionCookie(res) {
  res.clearCookie(sessionCookieName, sessionCookieOptions(false));
}

function accountsConfigured(res) {
  if (!process.env.JWT_SECRET) {
    res.status(503).json({ message: 'Customer accounts are not configured.' });
    return false;
  }

  return true;
}

function phoneLookupQuery(phone) {
  const digits = phone.slice(1);
  const digitPattern = value => value.split('').join('[\\s().-]*');
  const conditions = [
    { phoneNormalized: phone },
    { phone: { $in: [phone, digits] } },
    { phone: { $regex: new RegExp(`^\\+?${digitPattern(digits)}$`) } }
  ];

  if (digits.startsWith('91') && digits.length === 12) {
    const nationalNumber = digits.slice(2);
    conditions.push({
      phone: {
        $regex: new RegExp(
          `^(?:\\+?91[\\s().-]*0?[\\s().-]*)?${digitPattern(nationalNumber)}$`
        )
      }
    });
  }

  return { $or: conditions };
}

function findCustomerByPhone(phone) {
  return Customer.findOne(phoneLookupQuery(phone));
}

function otpErrorResponse(res, error, fallbackMessage) {
  if (error.status) {
    return res.status(error.status).json({ message: error.message });
  }

  console.error('Phone verification request failed:', error);
  return res.status(500).json({ message: fallbackMessage });
}

function setSessionCookie(res, customerId) {
  res.cookie(sessionCookieName, createToken(customerId), sessionCookieOptions());
}

function publicCustomer(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    phoneVerified: customer.phoneVerified,
    address: customer.address,
    city: customer.city,
    pincode: customer.pincode
  };
}

function createToken(customerId) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is missing.');
  }

  return jwt.sign({ sub: customerId.toString() }, secret, { expiresIn: '7d' });
}

router.post('/otp/send', otpIpLimiter, otpPhoneLimiter, async (req, res) => {
  if (!accountsConfigured(res)) {
    return;
  }

  if (!isMsg91Configured({ needsTemplate: true })) {
    return res.status(503).json({ message: 'Phone verification is not configured.' });
  }

  const body = req.body || {};
  const phone = normalizePhoneNumber(body.phone);
  const purpose = body.purpose;

  if (!phone) {
    return res.status(400).json({ message: 'Enter a valid phone number with country code.' });
  }

  if (!['login', 'registration'].includes(purpose)) {
    return res.status(400).json({ message: 'Choose a valid verification purpose.' });
  }

  try {
    const existingCustomer = await findCustomerByPhone(phone);

    if (purpose === 'registration' && existingCustomer) {
      return res.status(409).json({ message: 'This phone number is already linked to an account.' });
    }

    if (purpose === 'registration' || existingCustomer) {
      await sendMsg91Otp(phone);
    }

    return res.json({
      success: true,
      message: 'If an account matches this number, a verification code has been sent.'
    });
  } catch (error) {
    return otpErrorResponse(res, error, 'Could not send a verification code.');
  }
});

router.post('/otp/resend', otpIpLimiter, otpPhoneLimiter, async (req, res) => {
  if (!accountsConfigured(res)) {
    return;
  }

  if (!isMsg91Configured()) {
    return res.status(503).json({ message: 'Phone verification is not configured.' });
  }

  const body = req.body || {};
  const phone = normalizePhoneNumber(body.phone);
  const purpose = body.purpose;

  if (!phone || !['login', 'registration'].includes(purpose)) {
    return res.status(400).json({ message: 'Enter a valid phone number and verification purpose.' });
  }

  try {
    const existingCustomer = await findCustomerByPhone(phone);

    if (purpose === 'registration' && existingCustomer) {
      return res.status(409).json({ message: 'This phone number is already linked to an account.' });
    }

    if (purpose === 'registration' || existingCustomer) {
      await resendMsg91Otp(phone);
    }

    return res.json({
      success: true,
      message: 'If an account matches this number, a new code has been sent.'
    });
  } catch (error) {
    return otpErrorResponse(res, error, 'Could not resend the verification code.');
  }
});

router.post('/register', otpVerifyIpLimiter, otpVerifyPhoneLimiter, async (req, res) => {
  if (!accountsConfigured(res)) {
    return;
  }

  if (!isMsg91Configured({ needsTemplate: true })) {
    return res.status(503).json({ message: 'Phone verification is not configured.' });
  }

  const body = req.body || {};
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const phone = normalizePhoneNumber(body.phone);
  const password = String(body.password || '');
  const otp = String(body.otp || '').trim();

  if (name.length < 2 || name.length > 80) {
    return res.status(400).json({ message: 'Enter a name between 2 and 80 characters.' });
  }

  if (!emailPattern.test(email) || email.length > 254) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }

  if (!phone) {
    return res.status(400).json({ message: 'Enter a valid phone number with country code.' });
  }

  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ message: 'Your password must be at least 8 characters and no more than 72 bytes.' });
  }

  if (!otpPattern.test(otp)) {
    return res.status(400).json({ message: 'Enter the six-digit verification code.' });
  }

  try {
    if (await Customer.exists({ email })) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    if (await findCustomerByPhone(phone)) {
      return res.status(409).json({ message: 'This phone number is already linked to an account.' });
    }

    await verifyMsg91Otp(phone, otp);
    const passwordHash = await bcrypt.hash(password, 12);
    const customer = await Customer.create({
      name,
      email,
      phone,
      phoneNormalized: phone,
      phoneVerified: true,
      passwordHash
    });

    setSessionCookie(res, customer._id);

    return res.status(201).json({
      customer: publicCustomer(customer)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email or phone already exists.' });
    }

    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }

    console.error('Customer registration failed:', error);
    return res.status(500).json({ message: 'Could not create your account.' });
  }
});

router.post('/otp/login', otpVerifyIpLimiter, otpVerifyPhoneLimiter, async (req, res) => {
  if (!accountsConfigured(res)) {
    return;
  }

  if (!isMsg91Configured()) {
    return res.status(503).json({ message: 'Phone verification is not configured.' });
  }

  const body = req.body || {};
  const phone = normalizePhoneNumber(body.phone);
  const otp = String(body.otp || '').trim();

  if (!phone || !otpPattern.test(otp)) {
    return res.status(400).json({ message: 'Enter a valid phone number and six-digit code.' });
  }

  try {
    const customer = await findCustomerByPhone(phone);

    if (!customer) {
      return res.status(401).json({ message: 'The phone number or verification code is invalid.' });
    }

    await verifyMsg91Otp(phone, otp);
    customer.phone = phone;
    customer.phoneNormalized = phone;
    customer.phoneVerified = true;
    await customer.save();
    setSessionCookie(res, customer._id);

    return res.json({ customer: publicCustomer(customer) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'This phone number is already linked to another account.' });
    }

    if (error.status === 400) {
      return res.status(401).json({ message: 'The phone number or verification code is invalid.' });
    }

    return otpErrorResponse(res, error, 'Could not sign in with your phone number.');
  }
});

router.post('/login', async (req, res) => {
  if (!accountsConfigured(res)) {
    return;
  }

  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!emailPattern.test(email) || !password || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ message: 'Enter your email and password.' });
  }

  try {
    const customer = await Customer.findOne({ email }).select('+passwordHash');
    const passwordMatches = customer
      ? await bcrypt.compare(password, customer.passwordHash)
      : false;

    if (!customer || !passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    setSessionCookie(res, customer._id);

    return res.json({
      customer: publicCustomer(customer)
    });
  } catch (error) {
    console.error('Customer login failed:', error);
    return res.status(500).json({ message: 'Could not sign in right now.' });
  }
});

router.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  return res.json({ success: true });
});

router.get('/me', requireCustomer, async (req, res) => {
  try {
    const customer = await Customer.findById(req.customerId);

    if (!customer) {
      return res.status(401).json({ message: 'Your account could not be found. Please sign in again.' });
    }

    return res.json({ customer: publicCustomer(customer) });
  } catch (error) {
    console.error('Customer profile lookup failed:', error);
    return res.status(500).json({ message: 'Could not load your account.' });
  }
});

router.put('/profile', requireCustomer, async (req, res) => {
  const body = req.body || {};
  const name = String(body.name || '').trim();
  const address = String(body.address || '').trim();
  const city = String(body.city || '').trim();
  const pincode = String(body.pincode || '').trim();

  if (name.length < 2 || name.length > 80) {
    return res.status(400).json({ message: 'Enter a name between 2 and 80 characters.' });
  }

  if (address.length > 200 || city.length > 80 || pincode.length > 12) {
    return res.status(400).json({ message: 'One or more delivery details are too long.' });
  }

  try {
    const customer = await Customer.findByIdAndUpdate(
      req.customerId,
      { name, address, city, pincode },
      { new: true, runValidators: true }
    );

    if (!customer) {
      return res.status(401).json({ message: 'Your account could not be found. Please sign in again.' });
    }

    return res.json({ customer: publicCustomer(customer) });
  } catch (error) {
    console.error('Customer profile update failed:', error);
    return res.status(500).json({ message: 'Could not update your details.' });
  }
});

export default router;
