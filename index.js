const { MongoClient, ServerApiVersion } = require("mongodb");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;

// MongoDB URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.eclygum.mongodb.net/?appName=Cluster0`;

// Creating MongoDB client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// Connect to MongoDB
async function run() {
  try {
    await client.connect();
    const db = client.db("zap_shift_db");
    const parcelsCollection = db.collection("parcels");
    // to get all the parcel details
    app.get("/parcels", async (req, res) => {
      try {
        const query = {};
        const { email } = req.query; // get email from query params

        if (email) {
          query.senderEmail = email; // filter by senderEmail if provided
        }

        const result = await parcelsCollection.find(query).toArray(); // use query
        res.send(result);
      } catch (err) {
        console.error(err);
        res.status(500).send({ error: "Failed to fetch parcels" });
      }
    });

    // add a percel in percels collection
    app.post("/parcels", async (req, res) => {
      const parcel = req.body;
      const result = await parcelsCollection.insertOne(parcel);
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log("Successfully connected to MongoDB");
  } finally {
  }
}
run().catch(console.dir);

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.get("/", (req, res) => {
  res.send("Zap Shift DB is running....");
});

// Start server
app.listen(port, () => {
  console.log(`Listening on port: ${port}`);
});
