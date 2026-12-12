import mongoose from "mongoose";

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

const eventSchema = mongoose.Schema(
    {
        eventCode: { type: String, required: true, unique: true, trim: true, uppercase: true },
        name: { type: String, required: true, trim: true },
        venue: { type: String, required: true, trim: true },
        category: { type: String, required: true, enum: EVENT_CATEGORIES },
        date: { type: Date, required: true },
        price: { type: Number, required: true, min: 0 },
        seatsAvailable: { type: Number, required: true, min: 0 },
    },
    { timestamps: true }

)

export default mongoose.model('Event', eventSchema);