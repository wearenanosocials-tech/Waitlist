import mongoose, { Schema, Model } from 'mongoose';

export interface IAdmin {
    username: string;
    password: string;
    createdAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const Admin: Model<IAdmin> =
    mongoose.models.Admin || mongoose.model<IAdmin>('Admin', AdminSchema);

export default Admin;
