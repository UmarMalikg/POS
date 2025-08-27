const fs = require("fs");
const path = require("path");
const companyDB = require("../models/companyModel");

// Add or update company
exports.addOrUpdateCompany = (req, res) => {
  const { name } = req.body;
  const file = req.file;

  if (!name) {
    return res.status(400).json({ error: "Company name is required." });
  }

  // Path to store in DB (relative to server root for use in frontend)
  const newLogoPath = file ? `uploads/${file.filename}` : null;

  companyDB.findOne({}, (err, existing) => {
    if (err) {
      return res.status(500).json({ error: "Database error." });
    }

    // Create new entry
    if (!existing) {
      const company = {
        name,
        ...(newLogoPath && { logo: newLogoPath }),
        createdAt: new Date(),
      };

      companyDB.insert(company, (err, newDoc) => {
        if (err)
          return res.status(500).json({ error: "Failed to add company." });
        res.status(201).json(newDoc);
      });
    } else {
      // Prepare updated fields
      const updateData = {};

      if (name && name !== existing.name) {
        updateData.name = name;
      }

      if (newLogoPath) {
        // Remove old logo file if exists
        if (
          existing.logo &&
          fs.existsSync(path.join(__dirname, "..", existing.logo))
        ) {
          fs.unlinkSync(path.join(__dirname, "..", existing.logo));
        }
        updateData.logo = newLogoPath;
      }

      if (Object.keys(updateData).length === 0) {
        return res.json(existing); // Nothing to update
      }

      companyDB.update(
        { _id: existing._id },
        { $set: updateData },
        {},
        (err) => {
          if (err)
            return res.status(500).json({ error: "Failed to update company." });

          companyDB.findOne({ _id: existing._id }, (err, updatedDoc) => {
            if (err)
              return res
                .status(500)
                .json({ error: "Error retrieving updated data." });
            res.json(updatedDoc);
          });
        }
      );
    }
  });
};

// Get company info
exports.getCompany = (req, res) => {
  companyDB.findOne({}, (err, doc) => {
    if (err) return res.status(500).json({ error: "Database error." });
    if (!doc) return res.status(404).json({ error: "Company not found." });
    res.json(doc);
  });
};
