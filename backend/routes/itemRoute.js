const express = require("express");
const router = express.Router();

const itemController = require("../controllers/itemController");

// Create a new item
router.post("/", itemController.addItem);

// Get all items
router.get("/", itemController.getItems);

// Get a single item by itemCode
router.get("/:itemCode", itemController.getItemByCode);

// Update an item by itemCode
router.put("/:itemCode", itemController.updateItem);

// Delete an item by itemCode
router.delete("/:itemCode", itemController.deleteItem);

// ✅ EXPORT the router
module.exports = router;
