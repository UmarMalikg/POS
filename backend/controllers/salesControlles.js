const salesDB = require("../models/saleModel");
const itemsDB = require("../models/itemModel");

exports.addSale = (req, res) => {
  const { customerName, customerPhone, items } = req.body;

  if (!items || items.length <= 0) {
    return res.status(400).json({ error: "Items cannot be empty" });
  }

  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const newSale = {
    customerName,
    customerPhone,
    items,
    totalAmount,
    createdAt: new Date(),
  };

  let validationErrors = [];
  let completedChecks = 0;

  items.forEach((item) => {
    const { itemCode, quantity } = item;

    itemsDB.findOne({ itemCode }, (err, existingItem) => {
      completedChecks++;

      if (err) {
        validationErrors.push({
          itemCode,
          error: `Error finding item: ${err.message}`,
        });
      } else if (!existingItem) {
        validationErrors.push({
          itemCode,
          error: "Item with specified code not found",
        });
      } else if (existingItem.quantity < quantity) {
        validationErrors.push({
          itemCode,
          error: `Insufficient stock. Available: ${existingItem.quantity}, ${quantity}`,
        });
      }

      if (completedChecks === items.length) {
        if (validationErrors.length > 0) {
          return res.status(400).json({
            error: "Validation failed for one or more items",
            details: validationErrors,
          });
        }

        salesDB.insert(newSale, (err, insertedSale) => {
          if (err) {
            return res
              .status(500)
              .json({ error: "Failed to add sale to database." });
          }

          let updateErrors = [];
          let updatesDone = 0;

          items.forEach((item) => {
            const { itemCode, quantity } = item;

            itemsDB.update(
              { itemCode },
              { $inc: { quantity: -quantity } },
              {},
              (err) => {
                updatesDone++;
                if (err) {
                  updateErrors.push({
                    itemCode,
                    error: `Failed to update quantity: ${err.message}`,
                  });
                }

                if (updatesDone === items.length) {
                  if (updateErrors.length > 0) {
                    return res.status(207).json({
                      warning: "Sale recorded, but some stock updates failed",
                      sale: insertedSale,
                      errors: updateErrors,
                    });
                  }

                  return res.status(201).json(insertedSale);
                }
              }
            );
          });
        });
      }
    });
  });
};

exports.searchSales = (req, res) => {
  const { startDate, endDate, client, itemCode } = req.body;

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

  if (client) {
    const regex = new RegExp(client, "i");
    query.$or = [{ customerName: regex }, { customerPhone: regex }];
  }

  if (itemCode) {
    query["items.itemCode"] = itemCode;
  }

  salesDB.find(query, (err, docs) => {
    if (err) return res.status(500).json({ error: "Failed to search sales." });
    res.json(docs);
  });
};

exports.getSales = (req, res) => {
  salesDB
    .find({})
    .sort({ createdAt: -1 })
    .exec((err, docs) => {
      if (err)
        return res.status(500).json({ error: "Failed to retrieve sales." });
      res.json(docs);
    });
};

exports.deleteSale = (req, res) => {
  const { id } = req.params;

  salesDB.remove({ _id: id }, {}, (err, numRemoved) => {
    if (err) return res.status(500).json({ error: "Failed to delete sale." });
    if (numRemoved === 0)
      return res.status(404).json({ error: "Sale not found." });
    res.json({ message: "Sale deleted successfully." });
  });
};

exports.getSalesByPeriod = (req, res) => {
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

  salesDB.find(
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
          .json({ error: "Failed to retrieve sales for period." });
      res.json(docs);
    }
  );
};
