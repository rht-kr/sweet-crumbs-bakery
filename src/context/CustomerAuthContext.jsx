import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CustomerAuthContext = createContext(null);
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers
      }
    });
  } catch {
    throw new Error('Unable to reach the account service. Please try again later.');
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(`The account service returned an invalid response (${response.status}).`);
  }

  if (!response.ok) {
    const error = new Error(data.message || 'The account request could not be completed.');
    error.status = response.status;
    throw error;
  }

  return data;
}

function customerFromResponse(data) {
  if (!data.customer || typeof data.customer.id !== 'string') {
    throw new Error('The account service returned an incomplete customer profile.');
  }

  return data.customer;
}

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const data = await request('/auth/me');

        if (active) {
          setCustomer(customerFromResponse(data));
        }
      } catch (error) {
        if (!active) {
          return;
        }

        if (error.status !== 401) {
          setAuthError(error.message);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const authenticate = async (endpoint, details) => {
    setAuthError('');

    try {
      const data = await request(`/auth/${endpoint}`, {
        method: 'POST',
        body: JSON.stringify(details)
      });
      const authenticatedCustomer = customerFromResponse(data);

      setCustomer(authenticatedCustomer);

      return authenticatedCustomer;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const register = details => authenticate('register', details);
  const login = details => authenticate('login', details);

  const sendOtp = async details => {
    setAuthError('');

    try {
      const data = await request('/auth/otp/send', {
        method: 'POST',
        body: JSON.stringify(details)
      });

      if (!data || data.success !== true) {
        throw new Error('The account service did not confirm the OTP request.');
      }

      return data;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const resendOtp = async details => {
    setAuthError('');

    try {
      const data = await request('/auth/otp/resend', {
        method: 'POST',
        body: JSON.stringify(details)
      });

      if (!data || data.success !== true) {
        throw new Error('The account service did not confirm the resend request.');
      }

      return data;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const loginWithOtp = async details => {
    setAuthError('');

    try {
      const data = await request('/auth/otp/login', {
        method: 'POST',
        body: JSON.stringify(details)
      });
      const authenticatedCustomer = customerFromResponse(data);

      setCustomer(authenticatedCustomer);

      return authenticatedCustomer;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const updateProfile = async details => {
    setAuthError('');

    try {
      const data = await request(
        '/auth/profile',
        {
          method: 'PUT',
          body: JSON.stringify(details)
        }
      );
      const updatedCustomer = customerFromResponse(data);

      setCustomer(updatedCustomer);

      return updatedCustomer;
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const logout = async () => {
    setAuthError('');

    try {
      await request('/auth/logout', { method: 'POST' });
      setCustomer(null);
    } catch (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const value = useMemo(
    () => ({
      customer,
      isLoading,
      authError,
      clearAuthError: () => setAuthError(''),
      register,
      login,
      sendOtp,
      resendOtp,
      loginWithOtp,
      updateProfile,
      logout
    }),
    [customer, isLoading, authError]
  );

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const context = useContext(CustomerAuthContext);

  if (!context) {
    throw new Error('useCustomerAuth must be used within CustomerAuthProvider.');
  }

  return context;
}
