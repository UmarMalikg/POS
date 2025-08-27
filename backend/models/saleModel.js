const Datastore = require("nedb");

const itemsDB = new Datastore({ filename: "sales.db", autoload: true });

module.exports = itemsDB;
