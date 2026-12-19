import mongoose from 'mongoose';

interface ICartItem {
    productId: mongoose.Types.ObjectId;
    name: string;
    photo: string;
    price: number;
    quantity: number;
}

export interface ICart extends mongoose.Document {
    user: mongoose.Types.ObjectId;
    items: ICartItem[];
    total: number;
}

const cartSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        items: [
            {
                productId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                    required: true,
                },
                name: {
                    type: String,
                    required: true,
                },
                photo: {
                    type: String,
                    required: true,
                },
                price: {
                    type: Number,
                    required: true,
                },
                quantity: {
                    type: Number,
                    required: true,
                    default: 1,
                },
            },
        ],
        total: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

cartSchema.index({ user: 1 });

export default mongoose.model<ICart>('Cart', cartSchema);
