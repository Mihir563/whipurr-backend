const { MongoClient } = require('mongoose');
const database = {
  connect: function() {
        const uri = process.env.MONGODB_URI
    const client = new MongoClient(uri);

    client.connect(err => {
      if (err) {
        console.error("Error connecting to the database:", err);
        return;
      }
      console.log("Connected to the database");
      client.close();
    });
  }
};

module.exports = database;
