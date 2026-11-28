import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error("Falta MONGO_URI");
  }

  await mongoose.connect(uri);
  console.log(`MongoDB conectado: ${mongoose.connection.name}`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
  console.log("MongoDB desconectado");
}