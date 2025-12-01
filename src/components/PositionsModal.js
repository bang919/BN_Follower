import { useState, useEffect } from 'react';
import axios from 'axios';
import { useLanguage } from '@/contexts/LanguageContext';

export default function PositionsModal({ kol, onClose }) {
    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    useEffect(() => {
        const fetchPositions = async () => {
            try {
                const response = await axios.get(`/api/kols/positions?kolId=${kol.kol_id}`);
                console.log('PositionsModal received:', response.data.length, 'positions');
                console.log('Positions data:', response.data);
                setPositions(response.data);
            } catch (error) {
                console.error('Failed to fetch positions:', error);
            } finally {
                setLoading(false);
            }
        };

        if (kol) {
            fetchPositions();
        }
    }, [kol]);

    // Helper to format numbers
    const formatNumber = (num, decimals = 2) => {
        if (num === null || num === undefined) return '-';
        return parseFloat(num).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '900px' }}>
                <div className="modal-header">
                    <h3>{kol.kol_name} - 仓位</h3>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>

                <div className="modal-body">
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '2rem' }}>加载中...</div>
                    ) : positions.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>暂无持仓</div>
                    ) : (
                        <div className="table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>币种</th>
                                        <th>大小</th>
                                        <th>开仓价格</th>
                                        <th>标记价格</th>
                                        <th>保证金</th>
                                        <th style={{ textAlign: 'right' }}>盈亏 (回报率)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {positions.map((pos, index) => {
                                        const isLong = pos.positionSide === 'LONG' || (pos.positionSide === 'BOTH' && parseFloat(pos.positionAmount) > 0);
                                        const pnl = parseFloat(pos.unrealizedProfit || 0);
                                        const notionalValue = Math.abs(parseFloat(pos.notionalValue || 0));
                                        const leverage = parseFloat(pos.leverage || 1);
                                        const margin = notionalValue / leverage;
                                        const roe = (margin > 0) ? (pnl / margin) * 100 : 0;
                                        const pnlColor = pnl >= 0 ? 'var(--success-color)' : 'var(--danger-color)';

                                        return (
                                            <tr key={index}>
                                                <td>
                                                    <div style={{ fontWeight: '600' }}>{pos.symbol}</div>
                                                    <div style={{ fontSize: '0.75rem', marginTop: '2px' }}>
                                                        <span style={{
                                                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                                            padding: '2px 4px',
                                                            borderRadius: '2px',
                                                            marginRight: '4px'
                                                        }}>
                                                            永续
                                                        </span>
                                                        <span style={{
                                                            backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                                            padding: '2px 4px',
                                                            borderRadius: '2px'
                                                        }}>
                                                            {pos.leverage}x
                                                        </span>
                                                    </div>
                                                </td>
                                                <td style={{ color: isLong ? 'var(--success-color)' : 'var(--danger-color)' }}>
                                                    {formatNumber(pos.positionAmount, 3)} {pos.symbol.replace('USDT', '')}
                                                </td>
                                                <td>{formatNumber(pos.entryPrice)}</td>
                                                <td>{formatNumber(pos.markPrice)}</td>
                                                <td>
                                                    <div>{formatNumber(margin, 2)} USDT</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                        ({pos.isolated ? '逐仓' : '全仓'})
                                                    </div>
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <div style={{ color: pnlColor }}>{pnl > 0 ? '+' : ''}{formatNumber(pnl, 2)} USDT</div>
                                                    <div style={{ color: pnlColor, fontSize: '0.85rem' }}>
                                                        ({roe > 0 ? '+' : ''}{formatNumber(roe, 2)}%)
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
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
                    background-color: rgba(0, 0, 0, 0.7);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                    backdrop-filter: blur(4px);
                }
                .modal-content {
                    background-color: #1e2329;
                    border-radius: 12px;
                    width: 90%;
                    max-height: 90vh;
                    display: flex;
                    flex-direction: column;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
                    border: 1px solid var(--card-border);
                }
                .modal-header {
                    padding: 1.5rem;
                    border-bottom: 1px solid var(--card-border);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .modal-header h3 {
                    margin: 0;
                    color: var(--text-primary);
                }
                .close-btn {
                    background: none;
                    border: none;
                    color: var(--text-secondary);
                    font-size: 1.5rem;
                    cursor: pointer;
                    padding: 0;
                    line-height: 1;
                }
                .close-btn:hover {
                    color: var(--text-primary);
                }
                .modal-body {
                    padding: 1.5rem;
                    overflow-y: auto;
                }
                .table-container {
                    overflow-x: auto;
                }
                .data-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 0.9rem;
                }
                .data-table th {
                    text-align: left;
                    padding: 1rem;
                    color: var(--text-secondary);
                    font-weight: 500;
                    border-bottom: 1px solid var(--card-border);
                    white-space: nowrap;
                }
                .data-table td {
                    padding: 1rem;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                    color: var(--text-primary);
                    vertical-align: middle;
                }
                .data-table tr:last-child td {
                    border-bottom: none;
                }
                .data-table tr:hover td {
                    background-color: rgba(255, 255, 255, 0.02);
                }
            `}</style>
        </div>
    );
}
