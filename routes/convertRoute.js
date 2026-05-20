const express = require("express");
const multer = require("multer");

const { convertFile, getHistory } = require("../controllers/convertController");

const router = express.Router();

const upload = multer({
  dest: "uploads/",
});

router.post("/convert", upload.single("file"), convertFile);

router.get("/history", getHistory);

module.exports = router;
