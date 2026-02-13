import { create } from 'zustand';

export interface Product {
    id: number;
    barcode: string | null;
    name: string;
    price: number;
    stock: number;
    category: string | null;
}

export interface CartItem extends Product {
    quantity: number;
}

interface CartState {
    items: CartItem[];
    addToCart: (product: Product) => void;
    removeFromCart: (productId: number) => void;
    updateQuantity: (productId: number, quantity: number) => void;
    clearCart: () => void;
    total: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
    items: [],
    addToCart: (product) => set((state) => {
        const existingItem = state.items.find((item) => item.id === product.id);
        if (existingItem) {
            return {
                items: state.items.map((item) =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                ),
            };
        }
        return { items: [...state.items, { ...product, quantity: 1 }] };
    }),
    removeFromCart: (productId) => set((state) => ({
        items: state.items.filter((item) => item.id !== productId),
    })),
    updateQuantity: (productId, quantity) => set((state) => ({
        items: state.items.map((item) =>
            item.id === productId ? { ...item, quantity } : item
        ).filter((item) => item.quantity > 0),
    })),
    clearCart: () => set({ items: [] }),
    total: () => {
        const { items } = get();
        return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    },
}));
