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
        const { kolId } = req.body;

        if (!kolId) {
            return res.status(400).json({ error: 'KOL ID is required' });
        }

        try {
            // Fetch KOL details
            const details = await binance.getKolDetails(kolId);

            // Insert into DB
            const stmt = db.prepare(`
        INSERT INTO kol_monitor_list (kol_id, kol_name, kol_avatar, margin_balance)
        VALUES (?, ?, ?, ?)
      `);

            const result = stmt.run(
                details.kolId,
                details.name,
                details.avatar,
                details.marginBalance
            );

            // Return the complete KOL object with correct field names
            res.status(201).json({
                id: result.lastInsertRowid,
                kol_id: details.kolId,
                kol_name: details.name,
                kol_avatar: details.avatar,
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
