import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import { exec } from 'child_process';
import tokenStore from './tokenStore.js';
import util from 'util';
const execAsync = util.promisify(exec);

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = 5000;

// --- Removed hotspot start/stop endpoints ---
// Hotspot is handled manually via Windows Mobile Hotspot or MyPublicWiFi

// Issue token
app.post('/api/token/issue', (req, res) => {
    const t = tokenStore.issue(req.body);
    res.json({ ok: true, ...t });
});

// Auth / Captive Portal
app.post('/api/auth', async (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(400).json({ ok: false, error: 'missing token' });

    const valid = tokenStore.validate(token);
    if (!valid.ok) return res.status(401).json({ ok: false, error: valid.reason });

    let ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress;

    if (ip.startsWith('::ffff:')) ip = ip.substring(7);

    const id = ip;

    try {
        // Add firewall rule for real devices, prevent duplicates
        const checkRule = `netsh advfirewall firewall show rule name="AllowClient_${ip}"`;
        try {
            await execAsync(checkRule);
        } catch {
            await execAsync(`netsh advfirewall firewall add rule name="AllowClient_${ip}" dir=in action=allow remoteip=${ip}`);
        }

        tokenStore.allow(id);
        tokenStore.markUsed(token, id);
        res.json({ ok: true, allowed: id });
    } catch (e) {
        res.status(500).json({ ok: false, error: String(e) });
    }
});

// Background job to remove expired devices
setInterval(async () => {
    const expired = tokenStore.getExpiredTokens();
    for (const t of expired) {
        if (!t.usedBy) continue;
        const ips = t.usedBy.split(',');
        for (const ip of ips) {
            try {
                await execAsync(`netsh advfirewall firewall delete rule name="AllowClient_${ip}"`);
            } catch (e) {
                console.error('Failed removing firewall rule:', ip);
            }
        }
    }
}, 60 * 1000); // every 1 min

app.listen(PORT, () => console.log(`Portal server running on :${PORT}`));
