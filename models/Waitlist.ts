import mongoose, { Schema, Model } from 'mongoose';

export interface IWaitlist {
    email: string;
    whatsappNumber: string;
    createdAt: Date;
}

const WaitlistSchema = new Schema<IWaitlist>(
    {
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
        },
        whatsappNumber: {
            type: String,
            required: [true, 'WhatsApp number is required'],
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

// Prevent model recompilation during hot reload
const Waitlist: Model<IWaitlist> =
    mongoose.models.Waitlist || mongoose.model<IWaitlist>('Waitlist', WaitlistSchema);

export default Waitlist;
