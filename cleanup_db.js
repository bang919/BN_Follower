const db = require('./src/lib/db');

console.log('Starting database cleanup...');

try {
    // 1. Count total records
    const totalCount = db.prepare('SELECT COUNT(*) as count FROM kol_orders_history').get().count;
    console.log(`Total records before cleanup: ${totalCount}`);

    // 2. Identify duplicates (keep the one with the lowest ID)
    const duplicates = db.prepare(`
        SELECT order_id, COUNT(*) as count 
        FROM kol_orders_history 
        GROUP BY order_id 
        HAVING count > 1
    `).all();

    console.log(`Found ${duplicates.length} duplicate order_ids.`);

    // 3. Delete duplicates
    let deletedCount = 0;
    const deleteStmt = db.prepare(`
        DELETE FROM kol_orders_history 
        WHERE order_id = ? AND id NOT IN (
            SELECT MIN(id) 
            FROM kol_orders_history 
            WHERE order_id = ?
        )
    `);

    const transaction = db.transaction(() => {
        for (const dup of duplicates) {
            const result = deleteStmt.run(dup.order_id, dup.order_id);
            deletedCount += result.changes;
        }
    });

    transaction();
    console.log(`Deleted ${deletedCount} duplicate records.`);

    // 4. Ensure UNIQUE index exists
    // We can try to create a unique index. If it fails (already exists), that's fine.
    try {
        db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_order_id ON kol_orders_history(order_id)');
        console.log('Verified/Created UNIQUE index on order_id.');
    } catch (err) {
        console.log('Index creation note:', err.message);
    }

    // 5. Final count
    const finalCount = db.prepare('SELECT COUNT(*) as count FROM kol_orders_history').get().count;
    console.log(`Total records after cleanup: ${finalCount}`);

} catch (error) {
    console.error('Cleanup failed:', error);
}

console.log('Cleanup finished.');
process.exit(0);
