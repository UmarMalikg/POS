const express = require("express");
const router = express.Router();
const salesController = require("../controllers/salesControlles"); // adjust path as needed

// Add a new sale
router.post("/", salesController.addSale);

// Search sales with filters (POST body)
router.post("/search", salesController.searchSales);

// Get all sales
router.get("/", salesController.getSales);

// Delete sale by ID
router.delete("/:id", salesController.deleteSale);

// Get sales by period (day, week, month, year) - POST body params
router.post("/period", salesController.getSalesByPeriod);

module.exports = router;
