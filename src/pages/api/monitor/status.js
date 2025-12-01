import * as monitor from '@/lib/monitor';
import db from '@/lib/db';

export default function handler(req, res) {
    if (req.method === 'GET') {
        res.status(200).json(monitor.getStatus());
    } else if (req.method === 'POST') {
        const { action } = req.body;

        if (action === 'start') {
            // Ensure cookies are loaded
            const storedCookies = db.prepare('SELECT value FROM system_config WHERE key = ?').get('cookies');
            if (storedCookies) {
                monitor.setCookies(storedCookies.value);
            }

            monitor.startMonitoring();
            res.status(200).json({ message: 'Monitoring started', ...monitor.getStatus() });
        } else if (action === 'stop') {
            monitor.stopMonitoring();
            res.status(200).json({ message: 'Monitoring stopped', ...monitor.getStatus() });
        } else {
            res.status(400).json({ error: 'Invalid action' });
        }
    } else {
        res.setHeader('Allow', ['GET', 'POST']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
}
