const db = require('./src/lib/db');

try {
    console.log('Attempting to add margin_balance column...');
    db.exec('ALTER TABLE kol_monitor_list ADD COLUMN margin_balance DECIMAL(20,8)');
    console.log('Successfully added margin_balance column.');
} catch (error) {
    if (error.message.includes('duplicate column name')) {
        console.log('Column margin_balance already exists.');
    } else {
        console.error('Error adding column:', error.message);
    }
}
