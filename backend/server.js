const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const multer = require("multer");
const path = require("path");
const Achievement = require("./models/Achievement");

const app = express();

/* ===================== MODELS ===================== */
const Skill = require("./models/Skill");
const Project = require("./models/Project");
const Message = require("./models/Message");

/* ===================== MIDDLEWARE ===================== */
app.use(cors());
app.use(express.json());

/* ========= SERVE UPLOADED IMAGES ========= */
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ========= MULTER CONFIG (IMAGE UPLOAD) ========= */
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage: storage });

/* -------------------- ROOT -------------------- */
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

/* ===================== SKILLS ===================== */

app.post("/skills", async (req, res) => {
  try {
    const newSkill = new Skill(req.body);
    await newSkill.save();
    res.status(201).json(newSkill);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/skills", async (req, res) => {
  try {
    const skills = await Skill.find();
    res.json(skills);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/skills/:id", async (req, res) => {
  try {
    await Skill.findByIdAndDelete(req.params.id);
    res.json({ message: "Skill deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===================== PROJECTS ===================== */

app.post("/projects", upload.array("images", 6), async (req, res) => {
  try {
    const imagePaths = req.files.map(
      (file) => `http://localhost:5000/uploads/${file.filename}`
    );

    const newProject = new Project({
      title: req.body.title,
      shortDescription: req.body.shortDescription,
      fullDescription: req.body.fullDescription,
      techStack: req.body.techStack,
      liveLink: req.body.liveLink,
      images: imagePaths,
    });

    await newProject.save();
    res.status(201).json(newProject);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/projects", async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/projects/:id", async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: "Project deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/projects/:id", async (req, res) => {
  try {
    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===================== ACHIEVEMENTS ===================== */

/* ADD ACHIEVEMENT WITH IMAGE */
app.post("/achievements", upload.single("image"), async (req, res) => {
  try {
    let imagePath = "";

    if (req.file) {
      imagePath = `http://localhost:5000/uploads/${req.file.filename}`;
    }

    const newAchievement = new Achievement({
      title: req.body.title,
      description: req.body.description,
      link: req.body.link,
      image: imagePath,
    });

    await newAchievement.save();
    res.status(201).json(newAchievement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* GET ALL */
app.get("/achievements", async (req, res) => {
  try {
    const achievements = await Achievement.find().sort({ createdAt: -1 });
    res.json(achievements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* DELETE */
app.delete("/achievements/:id", async (req, res) => {
  try {
    await Achievement.findByIdAndDelete(req.params.id);
    res.json({ message: "Achievement deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* UPDATE (EDIT WITH OPTIONAL IMAGE CHANGE) */
app.put("/achievements/:id", upload.single("image"), async (req, res) => {
  try {
    const existing = await Achievement.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Achievement not found" });
    }

    let updatedImage = existing.image;

    if (req.file) {
      updatedImage = `http://localhost:5000/uploads/${req.file.filename}`;
    }

    const updated = await Achievement.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        description: req.body.description,
        link: req.body.link,
        image: updatedImage,
      },
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
/* ===================== CONTACT ===================== */

app.post("/contact", async (req, res) => {
  try {
    const newMessage = new Message(req.body);
    await newMessage.save();
    res.status(201).json({ message: "Message sent successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/contact", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===================== DATABASE ===================== */

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log(err));

/* ===================== SERVER ===================== */

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});