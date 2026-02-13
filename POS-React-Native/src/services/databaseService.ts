import { db } from '../database';
import { Product } from '../store/cartStore';

export interface Transaction {
    id: number;
    total: number;
    payment_method: string;
    date: string;
    items?: TransactionItem[];
}

export interface TransactionItem {
    id: number;
    transaction_id: number;
    product_id: number;
    name: string;
    quantity: number;
    price_at_sale: number;
}

export const DatabaseService = {
    // Products
    async getAllProducts(): Promise<Product[]> {
        return await db.getAllAsync<Product>('SELECT * FROM products ORDER BY name ASC');
    },

    async getProductByBarcode(barcode: string): Promise<Product | null> {
        return await db.getFirstAsync<Product>('SELECT * FROM products WHERE barcode = ?', [barcode]);
    },

    async saveProduct(product: Partial<Product> & { id?: number }) {
        const name = product.name ?? 'Unknown';
        const price = product.price ?? 0;
        const stock = product.stock ?? 0;
        const barcode = product.barcode ?? null;
        const category = product.category ?? null;

        if (product.id) {
            return await db.runAsync(
                'UPDATE products SET name = ?, price = ?, stock = ?, barcode = ?, category = ? WHERE id = ?',
                [name, price, stock, barcode, category, product.id]
            );
        } else {
            return await db.runAsync(
                'INSERT INTO products (name, price, stock, barcode, category) VALUES (?, ?, ?, ?, ?)',
                [name, price, stock, barcode, category]
            );
        }
    },

    async deleteProduct(id: number) {
        return await db.runAsync('DELETE FROM products WHERE id = ?', [id]);
    },

    // Transactions
    async createTransaction(total: number, items: any[]): Promise<number | undefined> {
        let transactionId: number | undefined;
        try {
            await db.withTransactionAsync(async () => {
                const result = await db.runAsync(
                    'INSERT INTO transactions (total, payment_method) VALUES (?, ?)',
                    [total, 'CASH']
                );
                transactionId = result.lastInsertRowId;

                if (!transactionId) {
                    throw new Error('Failed to retrieve transaction ID');
                }

                for (const item of items) {
                    await db.runAsync(
                        'INSERT INTO transaction_items (transaction_id, product_id, quantity, price_at_sale) VALUES (?, ?, ?, ?)',
                        [transactionId, item.id, item.quantity, item.price]
                    );

                    await db.runAsync(
                        'UPDATE products SET stock = stock - ? WHERE id = ?',
                        [item.quantity, item.id]
                    );
                }
            });
            return transactionId;
        } catch (error) {
            console.error('DatabaseService.createTransaction error:', error);
            throw error;
        }
    },

    async getAllCategories(): Promise<string[]> {
        const result = await db.getAllAsync<{ category: string }>('SELECT DISTINCT category FROM products WHERE category IS NOT NULL');
        return result.map(r => r.category);
    },

    async getProductsByCategory(category: string): Promise<Product[]> {
        return await db.getAllAsync<Product>('SELECT * FROM products WHERE category = ? ORDER BY name ASC', [category]);
    },

    async getTransactionHistory(): Promise<Transaction[]> {
        return await db.getAllAsync<Transaction>('SELECT * FROM transactions ORDER BY date DESC');
    },

    async getTransactionItems(transactionId: number): Promise<TransactionItem[]> {
        return await db.getAllAsync<TransactionItem>(`
            SELECT ti.*, p.name 
            FROM transaction_items ti 
            JOIN products p ON ti.product_id = p.id 
            WHERE ti.transaction_id = ?`,
            [transactionId]
        );
    },

    async updateUserPin(username: string, newPin: string) {
        return await db.runAsync('UPDATE users SET pin = ? WHERE username = ?', [newPin, username]);
    },

    async getSalesSummary() {
        try {
            const daily = await db.getFirstAsync<{ total: number }>(
                "SELECT SUM(total) as total FROM transactions WHERE date >= date('now', 'start of day')"
            );
            const weekly = await db.getFirstAsync<{ total: number }>(
                "SELECT SUM(total) as total FROM transactions WHERE date >= date('now', '-7 days')"
            );
            const monthly = await db.getFirstAsync<{ total: number }>(
                "SELECT SUM(total) as total FROM transactions WHERE date >= date('now', 'start of month')"
            );
            const yearly = await db.getFirstAsync<{ total: number }>(
                "SELECT SUM(total) as total FROM transactions WHERE date >= date('now', 'start of year')"
            );

            return {
                daily: daily?.total || 0,
                weekly: weekly?.total || 0,
                monthly: monthly?.total || 0,
                yearly: yearly?.total || 0
            };
        } catch (error) {
            console.error('Error getting sales summary:', error);
            return { daily: 0, weekly: 0, monthly: 0, yearly: 0 };
        }
    }
};
