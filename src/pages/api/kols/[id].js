import db from '@/lib/db';

export default function handler(req, res) {
    const { id } = req.query;

    if (req.method === 'DELETE') {
        try {
            const stmt = db.prepare('DELETE FROM kol_monitor_list WHERE id = ?');
            const result = stmt.run(id);

            if (result.changes === 0) {
                return res.status(404).json({ error: 'KOL not found' });
            }

            res.status(200).json({ message: 'KOL deleted successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    } else {
        res.setHeader('Allow', ['DELETE']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
}
