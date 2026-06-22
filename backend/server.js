import express from "express";
import cors from "cors";
import dbConnection from "./config/db.js";
import apiRoutes from "./routes/api.js";
import dotenv from "dotenv";
import "./telegram/bot.js";
const app = express();
dotenv.config();
const PORT = process.env.PORT || 3500;
app.use(cors());
app.use(express.json());
app.use("/api", apiRoutes);
//connection function
async function start() {
  try {
    const result = await dbConnection.execute("select 'verify'");
    await app.listen(PORT);
    console.log("database connection established");
    console.log(`server running port ${PORT}`);
  } catch (err) {
    console.log(err.message);
  }
}
start();
