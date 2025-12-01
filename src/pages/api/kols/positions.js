import * as binance from '@/lib/binance';

export default async function handler(req, res) {
    if (req.method === 'GET') {
        const { kolId } = req.query;

        if (!kolId) {
            return res.status(400).json({ error: 'KOL ID is required' });
        }

        try {
            const positions = await binance.getKolPositions(kolId);
            console.log('Positions API endpoint returning:', positions.length, 'positions');
            console.log('First position:', JSON.stringify(positions[0], null, 2));
            res.status(200).json(positions);
        } catch (error) {
            console.error('Error fetching positions:', error);
            res.status(500).json({ error: 'Failed to fetch positions' });
        }
    } else {
        res.setHeader('Allow', ['GET']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
}
