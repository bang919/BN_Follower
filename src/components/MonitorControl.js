import { useState, useEffect } from 'react';
import axios from 'axios';
import { useLanguage } from '@/contexts/LanguageContext';

export default function MonitorControl() {
    const [status, setStatus] = useState({ isRunning: false });
    const [loading, setLoading] = useState(false);
    const { t } = useLanguage();

    const fetchStatus = async () => {
        try {
            const res = await axios.get('/api/monitor/status');
            setStatus(res.data);
        } catch (error) {
            console.error('Failed to fetch monitor status');
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 5000);
        return () => clearInterval(interval);
    }, []);

    const toggleMonitor = async () => {
        setLoading(true);
        try {
            const action = status.isRunning ? 'stop' : 'start';
            const res = await axios.post('/api/monitor/status', { action });
            setStatus(res.data);
        } catch (error) {
            alert('Failed to toggle monitor');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
                <h3>{t('systemStatus')}</h3>
                <div style={{ marginTop: '0.5rem', color: status.isRunning ? 'var(--success-color)' : 'var(--text-secondary)' }}>
                    {status.isRunning ? `● ${t('monitoringActive')}` : `○ ${t('monitoringStopped')}`}
                </div>
            </div>
            <button
                className={`btn ${status.isRunning ? 'btn-danger' : 'btn-primary'}`}
                onClick={toggleMonitor}
                disabled={loading}
            >
                {status.isRunning ? t('stopMonitoring') : t('startMonitoring')}
            </button>
        </div>
    );
}
