const axios = require('axios');

const BINANCE_BASE_URL = 'https://www.binance.com';
const TRADE_HISTORY_API = 'https://www.binance.com/bapi/futures/v1/friendly/future/copy-trade/lead-portfolio/trade-history';

// Helper to get headers with cookies
const getHeaders = (cookies) => ({
    'Cookie': cookies || '',
});

/**
 * Fetch KOL details from Binance.
 * Try multiple methods:
 * 1. Try the internal API endpoint
 * 2. Fall back to parsing the HTML page
 */
async function getKolDetails(kolId, cookies) {
    // Validate cookies
    if (!cookies || cookies.trim() === '') {
        throw new Error('Cookies are required to fetch KOL details from Binance. Please provide your Binance cookies.');
    }

    try {
        // Parse the HTML page
        const url = `${BINANCE_BASE_URL}/zh-CN/copy-trading/lead-details/${kolId}`;
        const response = await axios.get(url, {
            headers: getHeaders(cookies)
        });

        const html = response.data;

        // Extract portfolioId from JSON string in HTML
        const portfolioIdMatch = html.match(/"portfolioId":"([^"]+)"/);
        if (!portfolioIdMatch) {
            throw new Error('Could not find portfolioId. Please check:\n1. Cookies are valid and not expired\n2. KOL ID is correct');
        }

        // Extract name from <div class="t-headline5 truncate">NAME</div>
        const headline5Match = html.match(/<div[^>]*class="[^"]*t-headline5[^"]*truncate[^"]*"[^>]*>([^<]+)<\/div>/);
        const kolName = headline5Match ? headline5Match[1].trim() : 'Unknown';

        // Extract avatar from img src in the specific div structure
        // Pattern: <div class="bn-flex mobile:mb-[16px] justify-between"><img loading="lazy" src="URL"
        const avatarMatch = html.match(/<div[^>]*class="[^"]*bn-flex[^"]*mobile:mb-\[16px\][^"]*justify-between[^"]*"[^>]*>[\s\S]*?<img[^>]*src="([^"]+)"/);
        const avatar = avatarMatch ? avatarMatch[1] : '';

        return {
            kolId: kolId,
            portfolioId: portfolioIdMatch[1],
            name: kolName,
            avatar: avatar,
        };

    } catch (error) {
        console.error('Error fetching KOL details:', error.message);
        throw error;
    }
}

/**
 * Fetch order history for a portfolio.
 */
async function getKolOrders(portfolioId, cookies) {
    try {
        const payload = {
            portfolioId: portfolioId,
            startTime: Date.now() - 30 * 1000,
            endTime: Date.now(),
            pageSize: 10,
        };

        const response = await axios.post(TRADE_HISTORY_API, payload, {
            headers: getHeaders(cookies)
        });

        if (response.data.code !== '000000' && response.data.code !== '0') {
            console.warn('Binance API returned error:', response.data);
        }

        const orders = (response.data.data && response.data.data.list) || [];

        return orders.map(order => ({
            orderId: order.id || order.orderId,
            symbol: order.symbol,
            side: order.side,
            positionSide: order.positionSide,
            orderType: order.type,
            price: order.price,
            quantity: order.qty || order.quantity,
            status: order.status,
            time: order.time || order.transactTime,
        }));

    } catch (error) {
        console.error('Error fetching KOL orders:', error.message);
        return [];
    }
}

module.exports = {
    getKolDetails,
    getKolOrders,
};
