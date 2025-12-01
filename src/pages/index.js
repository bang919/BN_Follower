import { useState, useEffect } from 'react';
import Head from 'next/head';
import axios from 'axios';
import KolList from '@/components/KolList';
import AddKolForm from '@/components/AddKolForm';
import MonitorControl from '@/components/MonitorControl';
import CookieHelper from '@/components/CookieHelper';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Home() {
    const [kols, setKols] = useState([]);
    const [loading, setLoading] = useState(true);
    const { language, switchLanguage, t } = useLanguage();

    const fetchKols = async () => {
        try {
            const res = await axios.get('/api/kols');
            setKols(res.data);
        } catch (error) {
            console.error('Failed to fetch KOLs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchKols();
    }, []);

    const handleAddKol = (newKol) => {
        setKols([newKol, ...kols]);
    };

    const handleDeleteKol = (id) => {
        setKols(kols.filter(k => k.id !== id));
    };

    return (
        <>
            <Head>
                <title>{t('title')}</title>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
            </Head>

            <div className="container">
                <header className="header">
                    <h1>{t('title')}</h1>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                            className={`btn ${language === 'zh' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => switchLanguage('zh')}
                            style={{ padding: '0.5rem 1rem' }}
                        >
                            中文
                        </button>
                        <button
                            className={`btn ${language === 'en' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => switchLanguage('en')}
                            style={{ padding: '0.5rem 1rem' }}
                        >
                            EN
                        </button>
                    </div>
                </header>

                <MonitorControl />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                    <div>
                        <AddKolForm onAdd={handleAddKol} />
                        <CookieHelper />
                    </div>

                    <div>
                        <div className="header" style={{ marginBottom: '1rem' }}>
                            <h2>{t('monitoredKols')}</h2>
                            <button className="btn btn-secondary" onClick={fetchKols}>{t('refresh')}</button>
                        </div>

                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '2rem' }}>{t('loading')}</div>
                        ) : (
                            <KolList kols={kols} onDelete={handleDeleteKol} />
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
