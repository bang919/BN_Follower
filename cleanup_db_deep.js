const db = require('./src/lib/db');

console.log('Starting deep database cleanup...');

try {
    const totalCount = db.prepare('SELECT COUNT(*) as count FROM kol_orders_history').get().count;
    console.log(`Total records: ${totalCount}`);

    // Identify duplicates based on content (if order_id is missing or unreliable)
    // Group by key fields
    const duplicates = db.prepare(`
        SELECT kol_id, symbol, order_time, side, price, quantity, COUNT(*) as count 
        FROM kol_orders_history 
        GROUP BY kol_id, symbol, order_time, side, price, quantity
        HAVING count > 1
    `).all();

    console.log(`Found ${duplicates.length} groups of duplicate records.`);

    let deletedCount = 0;
    const deleteStmt = db.prepare(`
        DELETE FROM kol_orders_history 
        WHERE kol_id = ? AND symbol = ? AND order_time = ? AND side = ? AND price = ? AND quantity = ?
        AND id NOT IN (
            SELECT MIN(id) 
            FROM kol_orders_history 
            WHERE kol_id = ? AND symbol = ? AND order_time = ? AND side = ? AND price = ? AND quantity = ?
        )
    `);

    const transaction = db.transaction(() => {
        for (const dup of duplicates) {
            const result = deleteStmt.run(
                dup.kol_id, dup.symbol, dup.order_time, dup.side, dup.price, dup.quantity,
                dup.kol_id, dup.symbol, dup.order_time, dup.side, dup.price, dup.quantity
            );
            deletedCount += result.changes;
        }
    });

    transaction();
    console.log(`Deleted ${deletedCount} duplicate records based on content.`);

    const finalCount = db.prepare('SELECT COUNT(*) as count FROM kol_orders_history').get().count;
    console.log(`Final record count: ${finalCount}`);

} catch (error) {
    console.error('Cleanup failed:', error);
}

console.log('Cleanup finished.');
process.exit(0);
