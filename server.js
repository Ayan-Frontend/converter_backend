const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config();

const app = express();

const convertRoutes = require("./routes/convertRoute");

// ======================
// MONGODB CONNECTION
// ======================

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((err) => {
    console.log("Mongo Error:", err);
  });

// ======================
// MIDDLEWARE
// ======================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// ======================
// STATIC FILES
// ======================

app.use("/uploads", express.static("uploads"));

// ======================
// TEST ROUTE
// ======================

app.get("/test-api", (req, res) => {
  res.json({
    cloudConvertKey: !!process.env.CLOUDCONVERT_API_KEY,

    mongoUri: !!process.env.MONGO_URI,

    baseUrl: process.env.BASE_URL,

    status: "working",
  });
});

// ======================
// ROUTES
// ======================

app.use("/api", convertRoutes);

// ======================
// START SERVER
// ======================

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
