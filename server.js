const express = require("express");
const fs = require("fs");
const cors = require("cors");
const multer = require("multer");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));



// ---------- File Upload (PDF) ----------
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === "application/pdf") cb(null, true);
        else cb(new Error("Only PDF allowed"));
    }
});

// ---------- Helpers ----------
function readJSON(file, def = []) {
    if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(def));
    return JSON.parse(fs.readFileSync(file, "utf-8"));
}
function writeJSON(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ---------- Routes ----------

// Admin Login
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    if (username === "admin" && password === "1234") {
        res.json({ success: true });
    } else {
        res.json({ success: false, msg: "Invalid credentials" });
    }
});

// Add Job (Admin)
app.post("/add-job", (req, res) => {
    const { company, title, location, salary, desc } = req.body;
    if (!company || !title || !location || !salary || !desc) {
        return res.json({ msg: "All fields required" });
    }
    const jobs = readJSON("jobs.json", []);
    jobs.push({ id: Date.now(), company, title, location, salary, desc });
    writeJSON("jobs.json", jobs);
    res.json({ msg: "Job added successfully" });
});

// Get All Jobs
app.get("/jobs", (req, res) => {
    const jobs = readJSON("jobs.json", []);
    res.json(jobs);
});

// Apply with PDF
app.post("/apply", upload.single("resume"), (req, res) => {
    const { name, email, jobId } = req.body;
    if (!name || !email || !req.file) {
        return res.json({ msg: "All fields required" });
    }
    const apps = readJSON("applications.json", []);
    apps.push({
        name,
        email,
        jobId,
        resume: req.file.filename
    });
    writeJSON("applications.json", apps);
    res.json({ msg: "Application submitted" });
});

app.listen(PORT, () => {
    console.log("Server running on http://localhost:" + PORT);
});
