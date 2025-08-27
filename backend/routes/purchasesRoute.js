const express = require("express");
const router = express.Router();
const purchasesController = require("../controllers/purchasesController"); // adjust the path accordingly

// Add a new purchase
router.post("/", purchasesController.addPurchase);

// Search purchases with filters (date range, supplier, itemCode)
router.post("/search", purchasesController.searchPurchases);

// Get all purchases
router.get("/", purchasesController.getPurchases);

// Delete purchase by ID
router.delete("/:id", purchasesController.deletePurchase);

// Get purchases by period (day, week, month, year) with optional date
router.post("/period", purchasesController.getPurchasesByPeriod);

module.exports = router;
