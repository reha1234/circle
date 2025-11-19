import express from "express";
import authRoutes from "./routes/auth.routes";

const app = express();

app.use(express.json());

// REGISTER ROUTES
app.use("/auth", authRoutes);

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
