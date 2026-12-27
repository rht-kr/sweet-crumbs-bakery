import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { CustomerAuthProvider } from './context/CustomerAuthContext';
import './App.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <CustomerAuthProvider>
        <App />
      </CustomerAuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);