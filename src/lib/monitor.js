const db = require('./db');
const binance = require('./binance');

let monitorInterval = null;
let isRunning = false;
const DEFAULT_INTERVAL = 30000; // 30 seconds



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
            // Fetch orders
            const orders = await binance.getKolOrders(kol.kol_id);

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
};
