import express from "express";
import pool from "./config/db.js";
import businessRoutes from "./routes/businessRoutes.js"
import productRoutes from "./routes/productRoutes.js"
import dashboardRoutes from "./routes/dashboardRoutes.js"
import analyticsRoutes from "./routes/analyticsRoutes.js"
import askBizlensRoutes from "./routes/askBizlensRoutes.js"
import documentRoutes from "./routes/documentRoutes.js"
import signupRoutes from "./routes/AuthRoutes.js"
import cors from "cors"
import cookieParser from "cookie-parser";


const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}))
app.use(cookieParser());
app.use(express.json())

app.use("/api/businesses", businessRoutes)
app.use("/api/products", productRoutes)
app.use("/api/dashboard", dashboardRoutes)
app.use("/api/analytics", analyticsRoutes)
app.use("/api/ask_bizlens", askBizlensRoutes)
app.use("/api/document", documentRoutes)
app.use("/api/auth", signupRoutes)

app.get("/", (req, res) => {
  res.json({
    message: "BizLens API is running",
  });
});

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, async () => {
  try {
    await pool.query("SELECT NOW()");
    console.log("PostgreSQL connected successfully");
    console.log(`Server running on port ${PORT}`);
  } catch (error) {
    console.error("PostgreSQL connection failed:", error);
  }
});