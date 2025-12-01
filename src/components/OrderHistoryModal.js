import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function OrderHistoryModal({ kol, onClose }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { language } = useLanguage();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const axios = (await import('axios')).default;
            const response = await axios.post('/api/kols/orders', {
                kolId: kol.kol_id
            });
            setOrders(response.data.orders);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleString(language === 'zh' ? 'zh-CN' : 'en-US');
    };

    const processOrders = (rawOrders) => {
        if (!rawOrders || rawOrders.length === 0) return [];

        // Group orders that are likely part of the same transaction
        // Same symbol, side, position_side, and close in time (< 60s)
        const aggregated = [];
        let current = null;

        // Sort by time descending first (should already be sorted, but ensure)
        const sorted = [...rawOrders].sort((a, b) => b.order_time - a.order_time);

        for (const order of sorted) {
            if (!current) {
                current = { ...order, count: 1 };
                continue;
            }

            const timeDiff = Math.abs(current.order_time - order.order_time);

            if (
                current.symbol === order.symbol &&
                current.side === order.side &&
                current.position_side === order.position_side &&
                timeDiff < 60000 // Within 60 seconds
            ) {
                // Merge
                const totalQty = parseFloat(current.quantity) + parseFloat(order.quantity);
                // Weighted average price
                const currentVal = parseFloat(current.price) * parseFloat(current.quantity);
                const orderVal = parseFloat(order.price) * parseFloat(order.quantity);
                current.price = (currentVal + orderVal) / totalQty;
                current.quantity = totalQty;
                current.count++;
                // Keep the latest time
                current.order_time = Math.max(current.order_time, order.order_time);
            } else {
                aggregated.push(current);
                current = { ...order, count: 1 };
            }
        }
        if (current) aggregated.push(current);

        return aggregated;
    };

    const formatSide = (side, positionSide) => {
        if (language !== 'zh') {
            return `${side} ${positionSide}`;
        }

        // Binance Chinese Terminology Mapping
        if (side === 'BUY') {
            return positionSide === 'LONG' ? '开多' : '平空';
        } else { // SELL
            return positionSide === 'LONG' ? '平多' : '开空';
        }
    };

    const getSideColor = (side, positionSide) => {
        // Binance Logic: Buy = Green, Sell = Red
        // Buy (Open Long, Close Short) -> Green
        // Sell (Close Long, Open Short) -> Red
        return side === 'BUY' ? 'var(--success-color)' : 'var(--danger-color)';
    };

    const displayOrders = processOrders(orders);

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{kol.kol_name} - {language === 'zh' ? '最近操作记录' : 'Recent Orders'}</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <div className="modal-body">
                    {loading && <div style={{ textAlign: 'center', padding: '2rem' }}>{language === 'zh' ? '加载中...' : 'Loading...'}</div>}

                    {error && <div style={{ color: 'var(--danger-color)', padding: '1rem' }}>{error}</div>}

                    {!loading && !error && displayOrders.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                            {language === 'zh' ? '最近7天无操作记录' : 'No orders in the last 7 days'}
                        </div>
                    )}

                    {!loading && !error && displayOrders.length > 0 && (
                        <div className="orders-table">
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <th style={{ padding: '0.75rem', textAlign: 'left' }}>{language === 'zh' ? '时间' : 'Time'}</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left' }}>{language === 'zh' ? '交易对' : 'Symbol'}</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left' }}>{language === 'zh' ? '方向' : 'Side'}</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'right' }}>{language === 'zh' ? '价格' : 'Price'}</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'right' }}>{language === 'zh' ? '数量' : 'Quantity'}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {displayOrders.map((order, index) => (
                                        <tr key={index} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <td style={{ padding: '0.75rem', fontSize: '0.85rem' }}>{formatTime(order.order_time)}</td>
                                            <td style={{ padding: '0.75rem', fontWeight: '600' }}>{order.symbol}</td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <span style={{
                                                    color: getSideColor(order.side, order.position_side),
                                                    fontWeight: '600'
                                                }}>
                                                    {formatSide(order.side, order.position_side)}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.75rem', textAlign: 'right', fontFamily: 'monospace' }}>
                                                {parseFloat(order.price).toFixed(order.price < 10 ? 4 : 2)}
                                            </td>
                                            <td style={{ padding: '0.75rem', textAlign: 'right', fontFamily: 'monospace' }}>
                                                {parseFloat(order.quantity).toFixed(3)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(4px);
        }

        .modal-content {
          background: var(--card-bg);
          border-radius: 12px;
          width: 90%;
          max-width: 900px;
          max-height: 80vh;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
          border: 1px solid var(--border-color);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid var(--border-color);
        }

        .modal-header h2 {
          margin: 0;
          font-size: 1.25rem;
        }

        .modal-close {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: var(--text-secondary);
          padding: 0.25rem 0.5rem;
          transition: color 0.2s;
        }

        .modal-close:hover {
          color: var(--text-primary);
        }

        .modal-body {
          padding: 1.5rem;
          max-height: calc(80vh - 100px);
          overflow-y: auto;
        }

        .orders-table {
          overflow-x: auto;
        }

        th {
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.85rem;
          text-transform: uppercase;
        }
      `}</style>
        </div>
    );
}
