import { useState } from 'react';
import axios from 'axios';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AddKolForm({ onAdd }) {
    const [kolId, setKolId] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { t } = useLanguage();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await axios.post('/api/kols', { kolId });

            onAdd(response.data);
            setKolId('');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add KOL');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <h3>{t('addNewKol')}</h3>
            <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
                <div className="input-group">
                    <label className="input-label">{t('kolId')}</label>
                    <input
                        type="text"
                        className="input-field"
                        value={kolId}
                        onChange={(e) => setKolId(e.target.value)}
                        placeholder={t('kolIdPlaceholder')}
                        required
                    />
                </div>

                {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem' }}>{error}</div>}

                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? t('adding') : t('addKol')}
                </button>
            </form>
        </div>
    );
}
