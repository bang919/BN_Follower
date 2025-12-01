import { useState } from 'react';
import axios from 'axios';
import { useLanguage } from '@/contexts/LanguageContext';
import OrderHistoryModal from './OrderHistoryModal';
import PositionsModal from './PositionsModal';

export default function KolList({ kols, onDelete }) {
    const { t } = useLanguage();
    const [deleting, setDeleting] = useState(null);
    const [selectedKol, setSelectedKol] = useState(null);
    const [viewingPositions, setViewingPositions] = useState(null);

    const handleDelete = async (e, id) => {
        e.preventDefault();
        e.stopPropagation();

        const confirmed = window.confirm(t('deleteConfirm'));

        if (!confirmed) return;

        setDeleting(id);
        try {
            const response = await axios.delete(`/api/kols/${id}`);
            onDelete(id);
        } catch (error) {
            console.error('Delete error:', error);
            alert(`删除失败: ${error.response?.data?.error || error.message}`);
        } finally {
            setDeleting(null);
        }
    };

    const handleViewOrders = (e, kol) => {
        e.preventDefault();
        e.stopPropagation();
        setSelectedKol(kol);
    };

    const handleViewPositions = (e, kol) => {
        e.preventDefault();
        e.stopPropagation();
        setViewingPositions(kol);
    };

    const handleOpenBinance = (e, kolId) => {
        e.preventDefault();
        e.stopPropagation();
        window.open(`https://www.binance.com/zh-CN/copy-trading/lead-details/${kolId}`, '_blank');
    };

    if (!kols || kols.length === 0) {
        return <div className="card" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>{t('noKols')}</div>;
    }

    return (
        <>
            <div className="kol-grid">
                {kols.map((kol) => (
                    <div key={kol.id} className="card kol-card">
                        <div className="kol-content">
                            <div className="kol-header">
                                <img
                                    src={kol.kol_avatar || 'https://public.bnbstatic.com/image/common/default-avatar.png'}
                                    alt={kol.kol_name}
                                    className="kol-avatar"
                                    onError={(e) => { e.target.src = 'https://public.bnbstatic.com/image/common/default-avatar.png'; }}
                                />
                                <div className="kol-details">
                                    <div className="kol-name">{kol.kol_name || 'Unknown'}</div>
                                    <div className="kol-id">ID: {kol.kol_id}</div>
                                    {kol.margin_balance !== undefined && kol.margin_balance !== null && (
                                        <div className="kol-balance">
                                            💰 {parseFloat(kol.margin_balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="kol-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                                    onClick={(e) => handleViewPositions(e, kol)}
                                    title="查看当前仓位"
                                >
                                    仓位
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                                    onClick={(e) => handleViewOrders(e, kol)}
                                    title="查看订单历史"
                                >
                                    操作记录
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                                    onClick={(e) => handleOpenBinance(e, kol.kol_id)}
                                    title="打开币安页面"
                                >
                                    主页
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-danger btn-icon"
                                    onClick={(e) => handleDelete(e, kol.id)}
                                    disabled={deleting === kol.id}
                                >
                                    {deleting === kol.id ? '...' : '✕'}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {selectedKol && (
                <OrderHistoryModal
                    kol={selectedKol}
                    onClose={() => setSelectedKol(null)}
                />
            )}

            {viewingPositions && (
                <PositionsModal
                    kol={viewingPositions}
                    onClose={() => setViewingPositions(null)}
                />
            )}
        </>
    );
}
