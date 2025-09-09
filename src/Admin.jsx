import React, { useState } from 'react';

export default function Admin() {
    const [issuedToken, setIssuedToken] = useState(null);

    async function handleIssue() {
        const response = await fetch('http://localhost:3000/api/token/issue', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ttlMinutes: 120 })
        });
        const data = await response.json();
        setIssuedToken(data);
    }

    return (
        <div style={{ maxWidth: 480, margin: '50px auto', fontFamily: 'Segoe UI, sans-serif', padding: '0 16px' }}>
            <h1 style={{ textAlign: 'center' }}>Admin: Issue Token</h1>
            <button onClick={handleIssue} style={{ padding: '10px', fontSize: '16px', cursor: 'pointer', display: 'block', margin: '20px auto' }}>Issue 2-hour Token</button>
            {issuedToken && (
                <div style={{ marginTop: '20px', textAlign: 'center' }}>
                    <p><strong>Token:</strong> {issuedToken.token}</p>
                    <p><strong>Expires:</strong> {new Date(issuedToken.exp).toLocaleString()}</p>
                </div>
            )}
        </div>
    );
}
