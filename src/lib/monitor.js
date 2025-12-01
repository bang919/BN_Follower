const db = require('./db');
const binance = require('./binance');

let monitorInterval = null;
let isRunning = false;
const DEFAULT_INTERVAL = 30000; // 30 seconds

// Global cookies storage (for simplicity, we might want to store this in DB or pass it around)
// For now, we'll assume we get cookies from the first active KOL or a global config.
// The requirements say "Frontend input cookies", so we should probably store cookies in the DB or a config table.
// For this phase, I'll assume cookies are passed or stored in a simple way. 
// Let's add a 'cookies' column to kol_monitor_list or just use a hardcoded one for now?
// Actually, the requirements say "Input KOL ID... Auto get cookies or manual input".
// We should probably store cookies with the KOL or globally.
// Let's assume cookies are passed when starting the monitor or stored in a separate config.
// For simplicity, I'll add a method to set cookies.
let globalCookies = '';

const setCookies = (cookies) => {
    globalCookies = cookies;
};

const startMonitoring = (interval = DEFAULT_INTERVAL) => {
    if (isRunning) return;

    console.log('Starting monitoring service...');
    isRunning = true;

    monitorInterval = setInterval(async () => {
        try {
            await runMonitorCycle();
        } catch (error) {
            console.error('Error in monitor cycle:', error);
        }
    }, interval);
};

const stopMonitoring = () => {
    if (!isRunning) return;

    console.log('Stopping monitoring service...');
    if (monitorInterval) {
        clearInterval(monitorInterval);
        monitorInterval = null;
    }
    isRunning = false;
};

const getStatus = () => {
    return { isRunning };
};

const runMonitorCycle = async () => {
    console.log('Running monitor cycle...');

    // Get active KOLs
    const kols = db.prepare('SELECT * FROM kol_monitor_list WHERE is_active = 1').all();

    if (kols.length === 0) {
        console.log('No active KOLs to monitor.');
        return;
    }

    for (const kol of kols) {
        try {
            if (!kol.portfolio_id) {
                console.warn(`KOL ${kol.kol_name} (${kol.kol_id}) has no portfolio_id, skipping.`);
                continue;
            }

            // Fetch orders
            const orders = await binance.getKolOrders(kol.portfolio_id, globalCookies);

            // Process orders
            const insertStmt = db.prepare(`
        INSERT OR IGNORE INTO kol_orders_history 
        (kol_id, order_id, symbol, side, position_side, order_type, price, quantity, status, order_time)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

            let newOrdersCount = 0;
            for (const order of orders) {
                const result = insertStmt.run(
                    kol.kol_id,
                    order.orderId,
                    order.symbol,
                    order.side,
                    order.positionSide,
                    order.orderType,
                    order.price,
                    order.quantity,
                    order.status,
                    order.time
                );

                if (result.changes > 0) {
                    newOrdersCount++;
                    console.log(`New order found for ${kol.kol_name}: ${order.symbol} ${order.side}`);
                    // TODO: Trigger copy trading callback (Phase 2)
                }
            }

            if (newOrdersCount > 0) {
                console.log(`Saved ${newOrdersCount} new orders for ${kol.kol_name}`);
            }

        } catch (error) {
            console.error(`Error monitoring KOL ${kol.kol_name}:`, error.message);
        }
    }
};

module.exports = {
    startMonitoring,
    stopMonitoring,
    getStatus,
    setCookies,
};
