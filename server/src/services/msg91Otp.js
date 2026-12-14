const MSG91_API = 'https://control.msg91.com/api/v5/otp';
const OTP_EXPIRY_MINUTES = 5;
const OTP_LENGTH = 6;

function providerError(message, status = 502) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

function getAuthKey() {
  const authKey = process.env.MSG91_AUTH_KEY;

  if (!authKey) {
    providerError('Phone verification is not configured.');
  }

  return authKey;
}

function parsePhoneNumber(value) {
  const input = String(value || '').trim();

  if (!/^[+()\d\s-]{7,24}$/.test(input)) {
    return null;
  }

  let digits = input.replace(/\D/g, '');

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }

  if (digits.length === 10) {
    digits = `91${digits}`;
  }

  if (digits.length < 8 || digits.length > 15) {
    return null;
  }

  return `+${digits}`;
}

async function requestMsg91(url, options, invalidCodeIsClientError = false) {
  let response;

  try {
    response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(10000)
    });
  } catch {
    providerError('The SMS service is temporarily unavailable.');
  }

  let data;

  try {
    data = await response.json();
  } catch {
    providerError('The SMS service returned an invalid response.');
  }

  if (response.status === 401) {
    providerError('The SMS service credentials are invalid.', 503);
  }

  if (!response.ok) {
    providerError(data.message || 'The SMS service rejected the request.');
  }

  if (data.type !== 'success') {
    providerError(
      invalidCodeIsClientError
        ? 'That code is invalid or has expired.'
        : (data.message || 'The SMS service could not process the request.'),
      invalidCodeIsClientError ? 400 : 502
    );
  }

  return data;
}

export function normalizePhoneNumber(value) {
  return parsePhoneNumber(value);
}

function msg91Mobile(phoneNumber) {
  return phoneNumber.slice(1);
}

export function isMsg91Configured({ needsTemplate = false } = {}) {
  return Boolean(
    process.env.MSG91_AUTH_KEY &&
    (!needsTemplate || process.env.MSG91_OTP_TEMPLATE_ID)
  );
}

export async function sendMsg91Otp(phoneNumber) {
  const authKey = getAuthKey();
  const templateId = process.env.MSG91_OTP_TEMPLATE_ID;

  if (!templateId) {
    providerError('The MSG91 OTP template is not configured.', 503);
  }

  const url = new URL(MSG91_API);
  url.search = new URLSearchParams({
    template_id: templateId,
    mobile: msg91Mobile(phoneNumber),
    otp_expiry: String(OTP_EXPIRY_MINUTES),
    otp_length: String(OTP_LENGTH),
    realTimeResponse: '1'
  });

  return requestMsg91(url, {
    method: 'POST',
    headers: {
      authkey: authKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({})
  });
}

export async function resendMsg91Otp(phoneNumber) {
  const authKey = getAuthKey();
  const url = new URL(`${MSG91_API}/retry`);
  url.search = new URLSearchParams({
    authkey: authKey,
    retrytype: 'text',
    mobile: msg91Mobile(phoneNumber)
  });

  return requestMsg91(url, { method: 'GET' });
}

export async function verifyMsg91Otp(phoneNumber, otp) {
  const authKey = getAuthKey();
  const url = new URL(`${MSG91_API}/verify`);
  url.search = new URLSearchParams({
    otp,
    mobile: msg91Mobile(phoneNumber)
  });

  return requestMsg91(
    url,
    {
      method: 'GET',
      headers: { authkey: authKey }
    },
    true
  );
}
