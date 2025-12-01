import * as binance from '@/lib/binance';

export default async function handler(req, res) {
    if (req.method === 'POST') {
        const { kolId, cookies } = req.body;

        if (!kolId) {
            return res.status(400).json({ error: 'KOL ID is required' });
        }

        try {
            // Test fetching KOL details
            const details = await binance.getKolDetails(kolId, cookies);

            res.status(200).json({
                success: true,
                data: details,
                message: 'Successfully fetched KOL details'
            });

        } catch (error) {
            console.error('Debug error:', error);
            res.status(500).json({
                success: false,
                error: error.message,
                stack: error.stack
            });
        }
    } else {
        res.setHeader('Allow', ['POST']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
}
