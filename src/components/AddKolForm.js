import { useState, useEffect } from 'react';
import axios from 'axios';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AddKolForm({ onAdd }) {
    const [kolId, setKolId] = useState('');
    const [cookies, setCookies] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { t } = useLanguage();

    // Load saved cookies from localStorage on mount
    useEffect(() => {
        const savedCookies = localStorage.getItem('binance_cookies');
        if (savedCookies) {
            setCookies(savedCookies);
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await axios.post('/api/kols', { kolId, cookies });

            // Save cookies to localStorage for next time
            if (cookies) {
                localStorage.setItem('binance_cookies', cookies);
            }

            onAdd(response.data);
            setKolId('');
            // Keep cookies for reuse
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add KOL');
        } finally {
            setLoading(false);
        }
    };

    const clearSavedCookies = () => {
        localStorage.removeItem('binance_cookies');
        setCookies('');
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

                <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label className="input-label">{t('cookies')}</label>
                        {cookies && (
                            <button
                                type="button"
                                onClick={clearSavedCookies}
                                style={{
                                    fontSize: '0.75rem',
                                    color: 'var(--text-secondary)',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    textDecoration: 'underline'
                                }}
                            >
                                清除已保存
                            </button>
                        )}
                    </div>
                    <textarea
                        className="input-field"
                        value={cookies}
                        onChange={(e) => setCookies(e.target.value)}
                        placeholder={t('cookiesPlaceholder')}
                        rows={3}
                        style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: '0.85rem' }}
                    />
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        💡 Cookies 会自动保存到浏览器，下次无需重新输入
                    </div>
                </div>

                {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem' }}>{error}</div>}

                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? t('adding') : t('addKol')}
                </button>
            </form>
        </div>
    );
}
