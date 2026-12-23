import mongoose from 'mongoose'

async function connectDb() {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is not configured");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to Db");
}

export default connectDb;
