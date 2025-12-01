import db from '@/lib/db';

export default async function handler(req, res) {
    if (req.method === 'POST') {
        const { kolId } = req.body;

        if (!kolId) {
            return res.status(400).json({ error: 'KOL ID is required' });
        }

        try {
            // Query orders from database (monitored data)
            const orders = db.prepare(`
        SELECT * FROM kol_orders_history 
        WHERE kol_id = ? 
        ORDER BY order_time DESC 
        LIMIT 100
      `).all(kolId);

            res.status(200).json({ orders });

        } catch (error) {
            console.error('Error fetching order history:', error);
            res.status(500).json({ error: error.message || 'Failed to fetch order history' });
        }
    } else {
        res.setHeader('Allow', ['POST']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
}
