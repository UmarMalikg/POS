const purchasesDB = require("../models/purchaceModel");
const itemsDB = require("../models/itemModel");

exports.addPurchase = (req, res) => {
  const { supplierName, supplierPhone, items } = req.body;

  if (!items || items.length <= 0) {
    return res.status(400).json({ error: "Items cannot be empty" });
  }

  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const newPurchase = {
    supplierName,
    supplierPhone,
    items,
    totalAmount,
    createdAt: new Date(),
  };

  purchasesDB.insert(newPurchase, (err, insertedPurchase) => {
    if (err) {
      return res.status(500).json({ error: "Failed to add purchase." });
    }

    items.forEach((item) => {
      const { itemCode } = item;

      itemsDB.findOne({ itemCode }, (err, existingItem) => {
        if (err) {
          console.error(`Error finding item with code ${itemCode}:`, err);
          return;
        }

        if (!existingItem) {
          const newItem = {
            ...item,
            price: parseFloat((item.price * 1.1).toFixed(2)),
          };

          itemsDB.insert(newItem, (err) => {
            if (err) {
              console.error(
                `Error inserting new item with code ${itemCode}:`,
                err
              );
            } else {
              console.log(`Inserted new item: ${itemCode}`);
            }
          });
        } else {
          const newQuantity = existingItem.quantity + item.quantity;

          itemsDB.update(
            { itemCode },
            { $set: { quantity: newQuantity } },
            {},
            (err) => {
              if (err) {
                console.error(
                  `Error updating item with code ${itemCode}:`,
                  err
                );
              } else {
                console.log(`Updated item quantity: ${itemCode}`);
              }
            }
          );
        }
      });
    });

    res.status(201).json(insertedPurchase);
  });
};

exports.searchPurchases = (req, res) => {
  const { startDate, endDate, supplier, itemCode } = req.body;

  let query = {};

  if (startDate || endDate) {
    query.createdAt = {};

    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      query.createdAt.$gte = start;
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.createdAt.$lte = end;
    }
  }

  if (supplier) {
    const regex = new RegExp(supplier, "i");
    query.$or = [{ supplierName: regex }, { supplierPhone: regex }];
  }

  if (itemCode) {
    query["items.itemCode"] = itemCode;
  }

  purchasesDB.find(query, (err, docs) => {
    if (err)
      return res.status(500).json({ error: "Failed to search purchases." });
    res.json(docs);
  });
};

exports.getPurchases = (req, res) => {
  purchasesDB
    .find({})
    .sort({ createdAt: -1 })
    .exec((err, docs) => {
      if (err)
        return res.status(500).json({ error: "Failed to retrieve purchases." });
      res.json(docs);
    });
};

exports.deletePurchase = (req, res) => {
  const { id } = req.params;

  purchasesDB.remove({ _id: id }, {}, (err, numRemoved) => {
    if (err)
      return res.status(500).json({ error: "Failed to delete purchase." });
    if (numRemoved === 0)
      return res.status(404).json({ error: "Purchase not found." });
    res.json({ message: "Purchase deleted successfully." });
  });
};

exports.getPurchasesByPeriod = (req, res) => {
  const { period, date } = req.body;

  if (!period) {
    return res
      .status(400)
      .json({ error: "Period parameter is required (day, week, month, year)" });
  }

  const baseDate = date ? new Date(date) : new Date();
  baseDate.setHours(0, 0, 0, 0);

  let startDate, endDate;

  switch (period.toLowerCase()) {
    case "day":
      startDate = new Date(baseDate);
      endDate = new Date(baseDate);
      endDate.setHours(23, 59, 59, 999);
      break;

    case "week":
      const dayOfWeek = baseDate.getDay();
      startDate = new Date(baseDate);
      startDate.setDate(baseDate.getDate() - dayOfWeek);
      startDate.setHours(0, 0, 0, 0);

      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
      break;

    case "month":
      startDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
      startDate.setHours(0, 0, 0, 0);

      endDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0);
      endDate.setHours(23, 59, 59, 999);
      break;

    case "year":
      startDate = new Date(baseDate.getFullYear(), 0, 1);
      startDate.setHours(0, 0, 0, 0);

      endDate = new Date(baseDate.getFullYear(), 11, 31);
      endDate.setHours(23, 59, 59, 999);
      break;

    default:
      return res
        .status(400)
        .json({ error: "Invalid period. Allowed: day, week, month, year" });
  }

  purchasesDB.find(
    {
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    },
    (err, docs) => {
      if (err)
        return res
          .status(500)
          .json({ error: "Failed to retrieve purchases for period." });
      res.json(docs);
    }
  );
};
