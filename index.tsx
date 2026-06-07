
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AntonProvider } from './src/api/use-anton.tsx';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <AntonProvider config={{ agentName: 'Son of Anton', host: 'x402' }}>
      <App />
    </AntonProvider>
  </React.StrictMode>
);
