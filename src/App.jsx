import React, { useState } from 'react';

export default function App() {
  const [token, setToken] = useState('');
  const [status, setStatus] = useState(null);
  const [issuedToken, setIssuedToken] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('Checking token...');
    try {
      const response = await fetch('http://localhost:5000/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      const result = await response.json();
      if (result.ok) {
        setStatus(`✅ Connected! Your device now has internet access.`);
      } else {
        setStatus(`❌ ${result.error || 'Invalid token'}`);
      }
    } catch (err) {
      setStatus('❌ Network error');
    }
  }

  async function handleIssueToken() {
    setStatus("Generating new token...");
    try {
      const response = await fetch('http://localhost:5000/api/token/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ttlMinutes: 60 }) // valid for 1 hour
      });
      const result = await response.json();
      if (result.ok) {
        setIssuedToken(result.token);
        setStatus(`✅ Token issued! Expires at ${new Date(result.exp).toLocaleString()}`);
      } else {
        setStatus("❌ Failed to issue token");
      }
    } catch (err) {
      setStatus("❌ Network error while issuing token");
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: '50px auto', fontFamily: 'Segoe UI, sans-serif', padding: '0 16px' }}>
      <h1 style={{ textAlign: 'center' }}>Wi-Fi Captive Portal</h1>
      <p style={{ textAlign: 'center' }}>Enter your access token to connect to the internet.</p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input
          type="text"
          placeholder="Enter your token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          required
          minLength={6}
          maxLength={16}
          style={{ padding: '8px', fontSize: '16px' }}
        />
        <button type="submit" style={{ padding: '10px', fontSize: '16px', cursor: 'pointer' }}>Connect</button>
      </form>

      <hr style={{ margin: '30px 0' }} />

      <div style={{ textAlign: 'center' }}>
        <button
          onClick={handleIssueToken}
          style={{ padding: '10px', fontSize: '16px', cursor: 'pointer', background: '#0078d7', color: 'white', border: 'none', borderRadius: '6px' }}
        >
          Generate New Token
        </button>

        {issuedToken && (
          <p style={{ marginTop: '20px', fontSize: '18px', fontWeight: 'bold' }}>
            Your Token: <span style={{ color: 'green' }}>{issuedToken}</span>
          </p>
        )}
      </div>

      {status && <p style={{ marginTop: '20px', textAlign: 'center' }}>{status}</p>}
    </div>
  );
}
