const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./config/db");

const convertRoutes = require("./routes/convertRoute");

dotenv.config();

connectDB();

const app = express();

app.use(cors());

app.use(express.json());

app.use("/uploads", express.static("uploads"));

app.use("/api", convertRoutes);

app.listen(process.env.PORT, () => {
  console.log("Server Running");
});
