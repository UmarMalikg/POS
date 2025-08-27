const Datastore = require("nedb");

const companyDB = new Datastore({ filename: "company.db", autoload: true });

module.exports = companyDB;
