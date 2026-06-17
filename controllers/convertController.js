// const fs = require("fs");

// const path = require("path");

// const sharp = require("sharp");

// const libre = require("libreoffice-convert");

// const CloudConvert = require("cloudconvert");

// const Conversion = require("../models/Conversion");

// // CLOUDCONVERT

// console.log("API Key:", process.env.CLOUDCONVERT_API_KEY?.slice(0, 20));

// const cloudConvert = new CloudConvert(process.env.CLOUDCONVERT_API_KEY);

// // ALLOWED FORMATS
// const allowedFormats = ["pdf", "docx", "txt", "html", "jpg", "png", "webp"];

// // CONVERT FILE

// exports.convertFile = async (req, res) => {
//   try {
//     const file = req.file;

//     const format = req.body.format;

//     // VALIDATION

//     if (!file) {
//       return res.status(400).json({
//         success: false,

//         message: "No file uploaded",
//       });
//     }

//     if (!allowedFormats.includes(format)) {
//       return res.status(400).json({
//         success: false,

//         message: "Unsupported format",
//       });
//     }

//     // UNIQUE FILE NAME

//     const unique = Date.now() + "-" + Math.floor(Math.random() * 999999);

//     const outputPath = `uploads/${unique}.${format}`;

//     // FILE EXTENSION

//     const ext = path.extname(file.originalname).toLowerCase();

//     // =========================
//     // IMAGE CONVERSION
//     // =========================

//     if (format === "jpg" || format === "png") {
//       await sharp(file.path).toFormat(format).toFile(outputPath);

//       const url = `${process.env.BASE_URL}/${outputPath}`;

//       // SAVE DATABASE

//       await Conversion.create({
//         originalName: file.originalname,

//         outputFormat: format,

//         outputUrl: url,
//       });

//       // DELETE TEMP FILE

//       fs.unlinkSync(file.path);

//       return res.json({
//         success: true,

//         url,

//         message: "Image converted successfully",
//       });
//     }

//     // =========================
//     // DOCX / PDF CONVERSION
//     // =========================

//     // USE CLOUDCONVERT FOR
//     // BETTER QUALITY

//     if (ext === ".docx" || ext === ".pdf") {
//       // CREATE JOB

//       console.log("Creating CloudConvert Job...");

//       const job = await cloudConvert.jobs.create({
//         tasks: {
//           "upload-file": {
//             operation: "import/upload",
//           },

//           convert: {
//             operation: "convert",

//             input: "upload-file",

//             output_format: format,
//           },

//           export: {
//             operation: "export/url",

//             input: "convert",
//           },
//         },
//       });

//       console.log("Job Created:", job.id);

//       // GET TASK

//       const uploadTask = job.tasks.find((task) => task.name === "upload-file");

//       // UPLOAD FILE

//       await cloudConvert.tasks.upload(
//         uploadTask,

//         fs.createReadStream(file.path),

//         file.originalname,
//       );

//       // WAIT FOR JOB

//       const completedJob = await cloudConvert.jobs.wait(job.id);

//       // EXPORT TASK

//       const exportTask = completedJob.tasks.find(
//         (task) => task.name === "export",
//       );

//       // FILE URL

//       const fileUrl = exportTask.result.files[0].url;

//       // SAVE DATABASE

//       await Conversion.create({
//         originalName: file.originalname,

//         outputFormat: format,

//         outputUrl: fileUrl,
//       });

//       // DELETE TEMP FILE

//       fs.unlinkSync(file.path);

//       return res.json({
//         success: true,

//         url: fileUrl,

//         message: "Document converted successfully",
//       });
//     }

//     // =========================
//     // LOCAL LIBREOFFICE FALLBACK
//     // =========================

//     const fileBuffer = fs.readFileSync(file.path);

//     libre.convert(fileBuffer, `.${format}`, undefined, async (err, done) => {
//       if (err) {
//         console.log(err);

//         return res.status(500).json({
//           success: false,

//           message: "Conversion failed",
//         });
//       }

//       fs.writeFileSync(outputPath, done);

//       const url = `${process.env.BASE_URL}/${outputPath}`;

//       // SAVE DATABASE

//       await Conversion.create({
//         originalName: file.originalname,

//         outputFormat: format,

//         outputUrl: url,
//       });

//       // DELETE TEMP FILE

//       fs.unlinkSync(file.path);

//       return res.json({
//         success: true,

//         url,

//         message: "File converted successfully",
//       });
//     });
//   } catch (err) {
//     console.log(err);

//     return res.status(500).json({
//       success: false,

//       message: "Server Error",
//     });
//   }
// };

// // =========================
// // GET HISTORY
// // =========================

// exports.getHistory = async (req, res) => {
//   try {
//     const history = await Conversion.find().sort({
//       createdAt: -1,
//     });

//     res.json({
//       success: true,

//       history,
//     });
//   } catch (err) {
//     console.log(err);

//     res.status(500).json({
//       success: false,

//       message: "Failed to fetch history",
//     });
//   }
// };

// // =========================
// // DELETE HISTORY ITEM
// // =========================

// exports.deleteHistory = async (req, res) => {
//   try {
//     const { id } = req.params;

//     await Conversion.findByIdAndDelete(id);

//     res.json({
//       success: true,

//       message: "History deleted",
//     });
//   } catch (err) {
//     console.log(err);

//     res.status(500).json({
//       success: false,

//       message: "Delete failed",
//     });
//   }
// };

const fs = require("fs");
const path = require("path");

const sharp = require("sharp");

const CloudConvert = require("cloudconvert");

const Conversion = require("../models/Conversion");

// const cloudConvert = new CloudConvert(process.env.CLOUDCONVERT_API_KEY);
const cloudConvert = new CloudConvert(process.env.CLOUDCONVERT_API_KEY, false);

const IMAGE_FORMATS = [".jpg", ".jpeg", ".png", ".webp"];

const ALLOWED_FORMATS = ["pdf", "docx", "txt", "jpg", "png", "webp"];

// =================================
// CONVERT FILE
// =================================

exports.convertFile = async (req, res) => {
  try {
    const file = req.file;

    const format = req.body.format;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    if (!format) {
      return res.status(400).json({
        success: false,
        message: "Output format required",
      });
    }

    if (!ALLOWED_FORMATS.includes(format)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported format",
      });
    }

    const ext = path.extname(file.originalname).toLowerCase();

    console.log("=================================");

    console.log("FILE:", file.originalname);

    console.log("INPUT EXT:", ext);

    console.log("OUTPUT FORMAT:", format);

    console.log("=================================");

    // =================================
    // IMAGE CONVERSION (SHARP)
    // =================================

    if (
      IMAGE_FORMATS.includes(ext) &&
      ["jpg", "png", "webp"].includes(format)
    ) {
      const unique = Date.now() + "-" + Math.floor(Math.random() * 999999);

      const outputPath = `uploads/${unique}.${format}`;

      await sharp(file.path).toFormat(format).toFile(outputPath);

      const url = `${process.env.BASE_URL}/${outputPath}`;

      await Conversion.create({
        originalName: file.originalname,

        outputFormat: format,

        outputUrl: url,
      });

      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      return res.json({
        success: true,
        url,
        message: "Image converted successfully",
      });
    }

    // =================================
    // DOCUMENT CONVERSION
    // =================================

    console.log("Creating CloudConvert Job...");

    const job = await cloudConvert.jobs.create({
      tasks: {
        "upload-file": {
          operation: "import/upload",
        },

        convert: {
          operation: "convert",

          input: "upload-file",

          output_format: format,
        },

        export: {
          operation: "export/url",

          input: "convert",
        },
      },
    });

    console.log("Job Created:", job.id);

    const uploadTask = job.tasks.find((task) => task.name === "upload-file");

    await cloudConvert.tasks.upload(
      uploadTask,

      fs.createReadStream(file.path),

      file.originalname,
    );

    console.log("Waiting For Conversion...");

    const completedJob = await cloudConvert.jobs.wait(job.id);

    const exportTask = completedJob.tasks.find(
      (task) => task.name === "export",
    );

    if (!exportTask || !exportTask.result || !exportTask.result.files) {
      throw new Error("CloudConvert export failed");
    }

    const fileUrl = exportTask.result.files[0].url;

    await Conversion.create({
      originalName: file.originalname,

      outputFormat: format,

      outputUrl: fileUrl,
    });

    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }

    return res.json({
      success: true,
      url: fileUrl,
      message: "Document converted successfully",
    });
  } catch (err) {
    console.log("========= ERROR =========");

    console.log(err);

    console.log("=========================");

    return res.status(500).json({
      success: false,

      message: err.message || "Server Error",
    });
  }
};

// =================================
// HISTORY
// =================================

exports.getHistory = async (req, res) => {
  try {
    const history = await Conversion.find().sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      history,
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Failed to fetch history",
    });
  }
};

// =================================
// DELETE HISTORY
// =================================

exports.deleteHistory = async (req, res) => {
  try {
    const { id } = req.params;

    await Conversion.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "History deleted",
    });
  } catch (err) {
    console.log(err);

    res.status(500).json({
      success: false,
      message: "Delete failed",
    });
  }
};
