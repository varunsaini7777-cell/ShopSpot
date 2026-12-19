import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { cloudinary } from '../config/cloudinary.config';
import { ApiError } from './ApiError';

const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'shopspot',
        format: async () => 'jpg', // supports promises as well
        public_id: () => 'sample-' + Date.now(),
    } as any,
});

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 12 },
    fileFilter: (_req, file, cb) => {
        if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) cb(null, true);
        else cb(new ApiError(400, 'Unsupported image format'));
    },
});


const uploadImage = (fieldName: string) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const uploadSingle = upload.single(fieldName);
        uploadSingle(req, res, (err: any) => {
            if (err) {
                return res.status(400).send({ message: 'Use a JPEG, PNG or WebP up to 5 MB and check upload settings' });
            }
            next();
        });
    };
};

const deleteImage = async (publicId: string) => {
    try {
        if (publicId) {
            await cloudinary.uploader.destroy(publicId);
        }
    } catch (error) {
        console.log('Error deleting image: ' + error.message);
    }
};

export { uploadImage, deleteImage };
