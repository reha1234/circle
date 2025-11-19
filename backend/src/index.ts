import express, { Request, Response } from "express";
import cors from "cors";

// Import routes (pastikan file-file ini ada)
// import commentRoutes from "./routes/commentRoutes";
// import followRoutes from "./routes/followRoutes";
// import postRoutes from "./routes/postRoutes";
const app = express();

// Middleware - urutan penting!
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
// Routes
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Backend Express TypeScript berjalan! 🚀" });
});

app.get("/products", (req: Request, res: Response) => {
  res.json([
    { id: 1, name: "Laptop Gaming", price: 15000000 },
    { id: 2, name: "Mouse Wireless", price: 250000 },
  ]);
});

// Static files
app.use("/uploads", express.static("uploads"));

// API Routes (uncomment ketika routes sudah dibuat)
// app.use("/comments", commentRoutes);
// app.use("/follow", followRoutes);
// app.use("/api/posts", postRoutes);

const PORT = 5000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
