const axios = require('axios');

const BINANCE_BASE_URL = 'https://www.binance.com';
const TRADE_HISTORY_API = 'https://www.binance.com/bapi/futures/v1/friendly/future/copy-trade/lead-portfolio/trade-history';
const PORTFOLIO_DETAIL_API = 'https://www.binance.com/bapi/futures/v1/friendly/future/copy-trade/lead-portfolio/detail';

/**
 * Fetch KOL details from Binance using the internal API.
 */
async function getKolDetails(kolId) {
    try {
        const response = await axios.get(PORTFOLIO_DETAIL_API, {
            params: { portfolioId: kolId }
        });

        const data = response.data;

        if (data.code !== '000000' && data.code !== '0') {
            throw new Error(`Binance API Error: ${data.message || data.code}`);
        }

        const kolData = data.data;

        if (!kolData) {
            throw new Error('No data returned from Binance API');
        }

        return {
            kolId: kolId, // The input ID is the portfolio ID
            name: kolData.nickName || kolData.nickname || 'Unknown',
            avatar: kolData.userPhotoUrl || kolData.avatarUrl,
            marginBalance: kolData.marginBalance,
        };

    } catch (error) {
        console.error('Error fetching KOL details:', error.message);
        throw error;
    }
}

/**
 * Fetch order history for a portfolio.
 */
async function getKolOrders(kolId) {
    try {
        const payload = {
            portfolioId: kolId,
            startTime: Date.now() - 24 * 60 * 60 * 1000, // Last 24 hours
            endTime: Date.now(),
            pageSize: 100,
        };

        const response = await axios.post(TRADE_HISTORY_API, payload);

        if (response.data.code !== '000000' && response.data.code !== '0') {
            console.warn('Binance API returned error:', response.data);
        }

        const orders = (response.data.data && response.data.data.list) || [];

        console.log('Raw orders from API:', JSON.stringify(orders.slice(0, 2), null, 2)); // Log first 2 orders

        return orders.map(order => {
            // Generate a unique ID since the API doesn't provide one
            // Combine key fields to create a unique identifier
            const uniqueId = `${order.symbol}_${order.side}_${order.positionSide}_${order.price}_${order.qty || order.quantity}_${order.time || order.transactTime}`;

            return {
                orderId: uniqueId,
                symbol: order.symbol,
                side: order.side,
                positionSide: order.positionSide,
                orderType: order.type,
                price: order.price,
                quantity: order.qty || order.quantity,
                status: order.status,
                time: order.time || order.transactTime,
            };
        });

    } catch (error) {
        console.error('Error fetching KOL orders:', error.message);
        return [];
    }
}

/**
 * Fetch current positions for a portfolio.
 */
async function getKolPositions(kolId) {
    try {
        const POSITIONS_API = 'https://www.binance.com/bapi/futures/v1/friendly/future/copy-trade/lead-data/positions';
        const response = await axios.get(POSITIONS_API, {
            params: { portfolioId: kolId }
        });

        if (response.data.code !== '000000' && response.data.code !== '0') {
            console.warn('Binance API returned error:', response.data);
        }

        // The API returns positions directly in response.data.data as an array
        const positions = Array.isArray(response.data.data) ? response.data.data : [];

        console.log('Total positions from API:', positions.length);

        // Filter: only show positions with valid entry price (meaning there's an open position)
        const filtered = positions.filter(pos => {
            const entryPrice = parseFloat(pos.entryPrice);
            const hasPosition = !isNaN(entryPrice) && entryPrice > 0;
            if (hasPosition) {
                console.log('Found position:', pos.symbol, pos.positionSide, 'entryPrice:', entryPrice);
            }
            return hasPosition;
        });

        console.log('Filtered positions:', filtered.length);
        return filtered;

    } catch (error) {
        console.error('Error fetching KOL positions:', error.message);
        return [];
    }
}

module.exports = {
    getKolDetails,
    getKolOrders,
    getKolPositions,
};
