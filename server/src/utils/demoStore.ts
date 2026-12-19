import { ShippingInfoType } from '../types/types';

export type DemoUser = {
    _id: string;
    uid: string;
    email: string;
    name: string;
    photoURL?: string;
    provider: string;
    role: 'user' | 'admin';
    gender: string;
    dob: string;
};

export type DemoProduct = {
    _id: string;
    name: string;
    photo: string;
    price: number;
    stock: number;
    category: string;
    description: string;
    featured: boolean;
    photoPublicId?: string;
    createdAt: string;
    updatedAt: string;
};

export type DemoCartItem = {
    productId: string;
    photo: string;
    name: string;
    price: number;
    quantity: number;
};

export type DemoCart = {
    _id: string;
    user: string;
    items: DemoCartItem[];
    total: number;
    createdAt: string;
    updatedAt: string;
};

export type DemoOrder = {
    _id: string;
    user: string;
    orderItems: Array<DemoCartItem & { _id: string }>;
    shippingInfo: ShippingInfoType;
    subtotal: number;
    tax: number;
    shippingCharges: number;
    discount: number;
    total: number;
    status: string;
    createdAt: string;
    updatedAt: string;
};

const now = () => new Date().toISOString();
const id = () => `${Date.now()}_${Math.random().toString(16).slice(2)}`;

export const isDemoMode = !/^mongodb(\+srv)?:\/\//.test(process.env.MONGO_URI || '');

const seededAt = now();
export const demoStore = {
    users: [] as DemoUser[],
    products: [
        {
            _id: 'demo_prod_1',
            name: 'Sleek Wooden Watch',
            photo: '/watch.webp',
            price: 12000,
            stock: 30,
            category: 'Accessories',
            description: 'Elegant wooden watch for daily wear.',
            featured: true,
            createdAt: seededAt,
            updatedAt: now(),
        },
        {
            _id: 'demo_prod_2',
            name: 'Organic Cotton T-Shirt',
            photo: '/tshirt.webp',
            price: 3500,
            stock: 50,
            category: 'Clothing',
            description: 'Soft and eco-friendly cotton tee.',
            featured: false,
            createdAt: seededAt,
            updatedAt: now(),
        },
        {
            _id: 'demo_prod_3',
            name: 'Luxury Leather Wallet',
            photo: '/wallet.webp',
            price: 8500,
            stock: 45,
            category: 'Accessories',
            description: 'Handcrafted leather wallet.',
            featured: true,
            createdAt: seededAt,
            updatedAt: now(),
        },
        {
            _id: 'demo_prod_4',
            name: 'Running Shoes',
            photo: '/shoes.webp',
            price: 7600,
            stock: 60,
            category: 'Footwear',
            description: 'Lightweight performance running shoes.',
            featured: false,
            createdAt: seededAt,
            updatedAt: now(),
        },
    ] as DemoProduct[],
    carts: [] as DemoCart[],
    orders: [] as DemoOrder[],
    nextId: id,
};