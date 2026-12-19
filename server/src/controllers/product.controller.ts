import { Request, Response, NextFunction } from 'express';
import { Product } from '../models/product.model';
import { BaseQueryType, NewProductBody, SearchProductsQuery } from '../types/types';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { deleteImage } from '../utils/cloudinary';
import { demoStore, isDemoMode } from '../utils/demoStore';

const now = () => new Date().toISOString();

const toDemoProduct = (product: (typeof demoStore.products)[number]) => ({
    ...product,
});

const filterDemoProducts = (query: SearchProductsQuery) => {
    const { search, category, sort, price, page = '1' } = query;
    const limit = Number(process.env.PRODUCTS_PER_PAGE) || 6;
    const skip = (Number(page) - 1) * limit;

    let products = [...demoStore.products];

    if (search) {
        const term = search.toLowerCase();
        products = products.filter((product) => product.name.toLowerCase().includes(term));
    }

    if (category) {
        products = products.filter((product) => product.category === category);
    }

    if (price) {
        const [min, max] = price.split(',').map(Number);
        products = products.filter((product) => {
            const meetsMin = Number.isNaN(min) ? true : product.price >= min;
            const meetsMax = Number.isNaN(max) ? true : product.price <= max;
            return meetsMin && meetsMax;
        });
    }

    if (sort && sort !== 'relevance') {
        products.sort((a, b) => (sort === 'asc' ? a.price - b.price : b.price - a.price));
    }

    const totalProducts = products.length;
    return {
        products: products.slice(skip, skip + limit).map(toDemoProduct),
        totalProducts,
        totalPages: Math.ceil(totalProducts / limit),
        currentPage: Number(page),
        totalPage: Math.ceil(totalProducts / limit),
    };
};

export const getLatestProducts = asyncHandler(async (req: Request, res: Response) => {
    if (isDemoMode) {
        const products = [...demoStore.products]
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .slice(0, 5)
            .map(toDemoProduct);

        return res.status(200).json({ success: true, products });
    }

    const products = await Product.find().sort({ createdAt: -1 }).limit(5);
    return res.status(200).json({ success: true, products });
});

export const getAllCategories = asyncHandler(async (req: Request, res: Response) => {
    if (isDemoMode) {
        const categories = [...new Set(demoStore.products.map((product) => product.category))];
        return res.status(200).json({ success: true, categories });
    }

    const categories = await Product.distinct('category');
    return res.status(200).json({ success: true, categories });
});

export const getAllProducts = asyncHandler(async (req: Request, res: Response) => {
    if (isDemoMode) {
        const result = filterDemoProducts(req.query as unknown as SearchProductsQuery);
        return res.status(200).json({ success: true, ...result });
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 8;
    const skip = (page - 1) * limit;
    const sortBy = req.query.sortBy ? JSON.parse(req.query.sortBy as string) : { id: '', desc: false };
    const sort: Record<string, 1 | -1> = {};

    if (sortBy.id) {
        sort[sortBy.id] = sortBy.desc ? -1 : 1;
    }

    const totalProducts = await Product.countDocuments();
    const products = await Product.find().sort(sort).skip(skip).limit(limit);

    return res.status(200).json({
        success: true,
        products,
        totalProducts,
        totalPages: Math.ceil(totalProducts / limit),
        currentPage: page,
    });
});

export const getProductDetails = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    if (isDemoMode) {
        const product = demoStore.products.find((item) => item._id === req.params.id);
        if (!product) {
            return next(new ApiError(404, 'Product not found'));
        }

        return res.status(200).json({ success: true, product });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
        return next(new ApiError(404, 'Product not found'));
    }

    return res.status(200).json({ success: true, product });
});

export const createNewProduct = asyncHandler(async (req: Request<{}, {}, NewProductBody>, res: Response, next: NextFunction) => {
    const { name, category, price, stock, description } = req.body;

    if (!name || !category || !price || !stock || !description) {
        return next(new ApiError(400, 'Please fill all fields'));
    }

    const file = req.file;

    if (isDemoMode) {
        const product = {
            _id: demoStore.nextId(),
            name,
            category: category.toLowerCase(),
            description,
            price: Number(price),
            stock: Number(stock),
            photo: file?.path || 'https://picsum.photos/seed/demo-product/600/600',
            photoPublicId: file?.filename,
            featured: false,
            createdAt: now(),
            updatedAt: now(),
        };

        demoStore.products.unshift(product);
        return res.status(201).json({ success: true, message: 'Product created successfully', product });
    }

    if (!file) {
        return next(new ApiError(400, 'Please upload a photo'));
    }

    const product = await Product.create({
        name,
        category: category.toLowerCase(),
        description,
        price,
        stock,
        photo: file.path,
        photoPublicId: file.filename,
    });

    return res.status(201).json({ success: true, message: 'Product created successfully', product });
});

export const updateProduct = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;
    const { name, category, price, stock, description } = req.body;

    if (isDemoMode) {
        const product = demoStore.products.find((item) => item._id === id);
        if (!product) {
            return next(new ApiError(404, 'Product not found'));
        }

        const file = req.file;
        if (file) {
            product.photo = file.path;
            product.photoPublicId = file.filename;
        }

        if (name) product.name = name;
        if (category) product.category = category.toLowerCase();
        if (price !== undefined) product.price = Number(price);
        if (stock !== undefined) product.stock = Number(stock);
        if (description) product.description = description;
        product.updatedAt = now();

        return res.status(200).json({ success: true, message: 'Product updated successfully', product });
    }

    const product = await Product.findById(id);
    if (!product) {
        return next(new ApiError(404, 'Product not found'));
    }

    const file = req.file;
    if (file) {
        if (product.photoPublicId) {
            await deleteImage(product.photoPublicId);
        }

        product.photo = file.path;
        product.photoPublicId = file.filename;
    }

    if (name) product.name = name;
    if (category) product.category = category.toLowerCase();
    if (price) product.price = price;
    if (stock) product.stock = stock;
    if (description) product.description = description;

    const updatedProduct = await product.save();
    return res.status(200).json({ success: true, message: 'Product updated successfully', product: updatedProduct });
});

export const searchProducts = asyncHandler(async (req: Request<{}, {}, {}, SearchProductsQuery>, res: Response) => {
    if (Object.values(req.query).some(value => typeof value !== 'string' || value.length > 200))
        throw new ApiError(400, 'Invalid search parameters');
    if (isDemoMode) {
        const result = filterDemoProducts(req.query);
        return res.status(200).json({ success: true, products: result.products, totalPage: result.totalPage });
    }

    const { search, category, sort, price, page = '1' } = req.query;
    const limit = Number(process.env.PRODUCTS_PER_PAGE) || 6;
    const skip = (Number(page) - 1) * limit;
    const baseQuery: BaseQueryType = {};

    if (search) {
        baseQuery.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    }

    if (category) {
        baseQuery.category = category;
    }

    if (price) {
        const [min, max] = price.split(',').map(Number);
        baseQuery.price = {};
        if (min !== undefined) baseQuery.price.$gte = min;
        if (max !== undefined) baseQuery.price.$lte = max;
    }

    const sortOption: { [key: string]: 1 | -1 } = {};
    if (sort && sort !== 'relevance') {
        sortOption.price = sort === 'asc' ? 1 : -1;
    }

    const [products, totalProducts] = await Promise.all([
        Product.find(baseQuery).sort(sortOption).limit(limit).skip(skip),
        Product.countDocuments(baseQuery),
    ]);

    const totalPage = Math.ceil(totalProducts / limit);

    return res.status(200).json({ success: true, products, totalPage });
});

export const deleteProduct = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;

    if (isDemoMode) {
        const index = demoStore.products.findIndex((product) => product._id === id);
        if (index === -1) {
            return next(new ApiError(404, 'Product not found'));
        }

        demoStore.products.splice(index, 1);
        return res.status(200).json({ success: true, message: 'Product deleted successfully' });
    }

    const product = await Product.findById(id);
    if (!product) {
        return next(new ApiError(404, 'Product not found'));
    }

    await deleteImage(product.photoPublicId);
    await product.deleteOne();

    return res.status(200).json({ success: true, message: 'Product deleted successfully' });
});

export const toggleFeaturedStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    if (isDemoMode) {
        const product = demoStore.products.find((item) => item._id === id);
        if (!product) {
            return next(new ApiError(404, 'Product not found'));
        }

        product.featured = !product.featured;
        product.updatedAt = now();
        return res.status(200).json({
            success: true,
            message: 'Product featured status updated successfully',
            product,
        });
    }

    const product = await Product.findById(id);
    if (!product) {
        return next(new ApiError(404, 'Product not found'));
    }

    product.featured = !product.featured;
    await product.save();

    return res.status(200).json({
        success: true,
        message: 'Product featured status updated successfully',
        product,
    });
});

export const getFeaturedProducts = asyncHandler(async (req: Request, res: Response) => {
    if (isDemoMode) {
        const products = demoStore.products.filter((product) => product.featured);
        return res.status(200).json({ success: true, products });
    }

    const products = await Product.find({ featured: true });
    return res.status(200).json({ success: true, products });
});
