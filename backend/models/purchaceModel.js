const Datastore = require("nedb");

const itemsDB = new Datastore({ filename: "purchases.db", autoload: true });

module.exports = itemsDB;
