import db from './db.js';
import { customAlphabet } from 'nanoid';

const nanoid = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8);

export default {
    issue({ ttlMinutes = 120 } = {}) {
        const token = nanoid();
        const exp = Date.now() + ttlMinutes * 60 * 1000;
        db.prepare(`INSERT INTO tokens (token, expires, usedBy) VALUES (?, ?, ?)`).run(token, exp, '');
        return { token, exp };
    },
    validate(token) {
        const rec = db.prepare(`SELECT * FROM tokens WHERE token=?`).get(token);
        if (!rec) return { ok: false, reason: 'invalid' };
        if (Date.now() > rec.expires) return { ok: false, reason: 'expired' };
        return { ok: true, rec };
    },
    markUsed(token, identifier) {
        const rec = db.prepare(`SELECT * FROM tokens WHERE token=?`).get(token);
        if (!rec) return;
        const updatedUsed = rec.usedBy ? rec.usedBy.split(',') : [];
        if (!updatedUsed.includes(identifier)) updatedUsed.push(identifier);
        db.prepare(`UPDATE tokens SET usedBy=? WHERE token=?`).run(updatedUsed.join(','), token);
    },
    allow(identifier) {
        db.prepare(`INSERT OR REPLACE INTO whitelist (identifier, allowedAt) VALUES (?, ?)`).run(identifier, Date.now());
    },
    isAllowed(identifier) {
        const rec = db.prepare(`SELECT * FROM whitelist WHERE identifier=?`).get(identifier);
        return !!rec;
    },
    getAllActiveTokens() {
        return db.prepare(`SELECT * FROM tokens WHERE expires > ?`).all(Date.now());
    },
    getExpiredTokens() {
        return db.prepare(`SELECT * FROM tokens WHERE expires <= ?`).all(Date.now());
    }
};
