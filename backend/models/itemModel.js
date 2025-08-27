const Datastore = require("nedb");

const itemsDB = new Datastore({ filename: "items.db", autoload: true });

module.exports = itemsDB;
