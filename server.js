const express = require("express");

const cors = require("cors");

const dotenv = require("dotenv");

const convertRoutes = require("./routes/convertRoute");

dotenv.config();

const app = express();

app.use(cors());

app.use(express.json());

app.use("/api", convertRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
