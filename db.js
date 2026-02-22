const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    mongoose.set("strictQuery", true);

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser:    true,
      useUnifiedTopology: true,
    });

    console.log(`✅  MongoDB: ${conn.connection.host}`);

    mongoose.connection.on("error", (err) =>
      console.error("MongoDB error:", err)
    );
    mongoose.connection.on("disconnected", () =>
      console.warn("MongoDB disconnected — attempting reconnect…")
    );
  } catch (err) {
    console.error("❌  MongoDB connection failed:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
