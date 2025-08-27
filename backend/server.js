try {
  const express = require("express");
  const cors = require("cors");
  const path = require("path");

  const app = express();
  const PORT = 3001;

  const itemRoutes = require("./routes/itemRoute");
  const salesRoutes = require("./routes/salesRoute");
  const purchasesRoutes = require("./routes/purchasesRoute");
  const companyRoutes = require("./routes/companyRoute");

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Routes
  app.use("/items", itemRoutes);
  app.use("/sales", salesRoutes);
  app.use("/purchases", purchasesRoutes);
  app.use("/company", companyRoutes);
  app.use("/uploads", express.static(path.join(__dirname, "uploads")));

  // Start server
  app.listen(PORT, () => {
    console.log(`✅ Backend server running on http://localhost:${PORT}`);
  });
} catch (err) {
  console.error("❌ CRASH:", err.message);
}
