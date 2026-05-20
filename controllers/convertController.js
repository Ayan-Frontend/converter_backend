const sharp = require("sharp");
const fs = require("fs");
const libre = require("libreoffice-convert");

const Conversion = require("../models/Conversion");

exports.convertFile = async (req, res) => {
  try {
    const file = req.file;
    const format = req.body.format;

    if (!file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    const unique = Date.now() + "-" + Math.floor(Math.random() * 999999);

    const outputPath = `uploads/${unique}.${format}`;

    // IMAGE CONVERSION

    if (format === "jpg" || format === "png") {
      await sharp(file.path).toFormat(format).toFile(outputPath);

      const url = `http://localhost:5000/${outputPath}`;

      // SAVE DATABASE

      await Conversion.create({
        originalName: file.originalname,

        outputFormat: format,

        outputUrl: url,
      });

      return res.json({
        success: true,
        url,
      });
    }

    // DOCUMENT CONVERSION

    const fileBuffer = fs.readFileSync(file.path);

    libre.convert(fileBuffer, `.${format}`, undefined, async (err, done) => {
      if (err) {
        return res.status(500).json({
          message: "Conversion failed",
        });
      }

      fs.writeFileSync(outputPath, done);

      const url = `http://localhost:5000/${outputPath}`;

      // SAVE DATABASE

      await Conversion.create({
        originalName: file.originalname,

        outputFormat: format,

        outputUrl: url,
      });

      res.json({
        success: true,
        url,
      });
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const history = await Conversion.find().sort({
      createdAt: -1,
    });

    res.json(history);
  } catch (err) {
    console.log(err);
  }
};
