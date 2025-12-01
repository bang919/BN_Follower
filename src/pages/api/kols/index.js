import db from '@/lib/db';
import * as binance from '@/lib/binance';
import * as monitor from '@/lib/monitor';

export default async function handler(req, res) {
    if (req.method === 'GET') {
        try {
            const kols = db.prepare('SELECT * FROM kol_monitor_list ORDER BY created_at DESC').all();
            res.status(200).json(kols);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    } else if (req.method === 'POST') {
        const { kolId, cookies } = req.body;

        if (!kolId) {
            return res.status(400).json({ error: 'KOL ID is required' });
        }

        try {
            // Update cookies if provided
            if (cookies) {
                db.prepare('INSERT OR REPLACE INTO system_config (key, value) VALUES (?, ?)').run('cookies', cookies);
                monitor.setCookies(cookies);
            } else {
                // Try to get cookies from DB if not provided
                const storedCookies = db.prepare('SELECT value FROM system_config WHERE key = ?').get('cookies');
                if (storedCookies) {
                    monitor.setCookies(storedCookies.value);
                }
            }

            // Fetch KOL details
            // Use the cookies we have (either from request or global monitor state)
            // Note: monitor.setCookies updates the global variable in monitor.js, but we might need to pass it explicitly here if monitor.js isn't sharing state perfectly in dev mode (hot reload issues).
            // Ideally, we read from DB or passed cookies.
            const currentCookies = cookies || (db.prepare('SELECT value FROM system_config WHERE key = ?').get('cookies')?.value);

            const details = await binance.getKolDetails(kolId, currentCookies);

            // Insert into DB
            const stmt = db.prepare(`
        INSERT INTO kol_monitor_list (kol_id, kol_name, kol_avatar, portfolio_id)
        VALUES (?, ?, ?, ?)
      `);

            const result = stmt.run(details.kolId, details.name, details.avatar, details.portfolioId);

            // Return the complete KOL object with correct field names
            res.status(201).json({
                id: result.lastInsertRowid,
                kol_id: details.kolId,
                kol_name: details.name,
                kol_avatar: details.avatar,
                portfolio_id: details.portfolioId,
                is_active: 1
            });

        } catch (error) {
            console.error('Add KOL Error:', error);
            res.status(500).json({ error: error.message || 'Failed to add KOL' });
        }
    } else {
        res.setHeader('Allow', ['GET', 'POST']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
}
