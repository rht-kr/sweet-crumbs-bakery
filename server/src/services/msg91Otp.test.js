import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import {
  normalizePhoneNumber,
  resendMsg91Otp,
  sendMsg91Otp,
  verifyMsg91Otp
} from './msg91Otp.js';

const originalFetch = globalThis.fetch;
const originalAuthKey = process.env.MSG91_AUTH_KEY;
const originalTemplateId = process.env.MSG91_OTP_TEMPLATE_ID;

afterEach(() => {
  globalThis.fetch = originalFetch;

  if (originalAuthKey === undefined) {
    delete process.env.MSG91_AUTH_KEY;
  } else {
    process.env.MSG91_AUTH_KEY = originalAuthKey;
  }

  if (originalTemplateId === undefined) {
    delete process.env.MSG91_OTP_TEMPLATE_ID;
  } else {
    process.env.MSG91_OTP_TEMPLATE_ID = originalTemplateId;
  }
});

test('normalizes local Indian and international phone numbers', () => {
  assert.equal(normalizePhoneNumber('98765 43210'), '+919876543210');
  assert.equal(normalizePhoneNumber('+1 (415) 555-0132'), '+14155550132');
  assert.equal(normalizePhoneNumber('123'), null);
});

test('sends an OTP through MSG91 using the configured template and country-code format', async () => {
  process.env.MSG91_AUTH_KEY = 'test-auth-key';
  process.env.MSG91_OTP_TEMPLATE_ID = 'test-template';
  let capturedRequest;
  globalThis.fetch = async (url, options) => {
    capturedRequest = { url: new URL(url), options };
    return Response.json({ type: 'success' });
  };

  await sendMsg91Otp('+919876543210');

  assert.equal(capturedRequest.url.searchParams.get('mobile'), '919876543210');
  assert.equal(capturedRequest.url.searchParams.get('template_id'), 'test-template');
  assert.equal(capturedRequest.url.searchParams.get('otp_length'), '6');
  assert.equal(capturedRequest.options.headers.authkey, 'test-auth-key');
});

test('treats an invalid OTP as an error even when MSG91 returns HTTP 200', async () => {
  process.env.MSG91_AUTH_KEY = 'test-auth-key';
  globalThis.fetch = async () => Response.json({ type: 'error', message: 'invalid' });

  await assert.rejects(
    verifyMsg91Otp('+919876543210', '123456'),
    error => error.status === 400 && error.message === 'That code is invalid or has expired.'
  );
});

test('resends an OTP using MSG91 retry parameters', async () => {
  process.env.MSG91_AUTH_KEY = 'test-auth-key';
  let capturedUrl;
  globalThis.fetch = async url => {
    capturedUrl = new URL(url);
    return Response.json({ type: 'success' });
  };

  await resendMsg91Otp('+919876543210');

  assert.equal(capturedUrl.pathname, '/api/v5/otp/retry');
  assert.equal(capturedUrl.searchParams.get('authkey'), 'test-auth-key');
  assert.equal(capturedUrl.searchParams.get('retrytype'), 'text');
  assert.equal(capturedUrl.searchParams.get('mobile'), '919876543210');
});
