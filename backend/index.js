const express = require("express");
const cors = require("cors");
const puppeteer = require("puppeteer");
const axe = require("axe-core");
const pa11y = require("pa11y");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const upload = multer({
    dest: "uploads/",
});

app.post("/scanAxe", async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ error: "URL is required" });
    }

    try {
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        await page.goto(url);

        await page.addScriptTag({ content: axe.source });

        const results = await page.evaluate(async () => {
            return await axe.run();
        });

        await browser.close();

        res.json(results.violations);
    } catch (error) {
        console.error("Error scanning the website:", error);
        res.status(500).json({ error: "Failed to scan the website" });
    }
});

app.post("/scanPa11y", async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ error: "URL is required" });
    }

    try {
        const results = await pa11y(url, {
            standard: "WCAG2AA",
        });

        res.json(results.issues);
    } catch (error) {
        console.error("Error scanning with Pa11y:", error);
        res.status(500).json({ error: "Failed to scan the website" });
    }
})

app.post("/uploadFile", upload.single("htmlFile"), async (req, res) => {
    console.log("File:", req.file);

    if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
    }

    try {
        const filePath = path.join(__dirname, req.file.path);
        const htmlContent = fs.readFileSync(filePath, "utf-8");
        const browser = await puppeteer.launch();
        const page = await browser.newPage();

        await page.setContent(htmlContent);

        await page.addScriptTag({ content: axe.source });

        const results = await page.evaluate(async () => {
            return await axe.run();
        });
        console.log("Pallavi check nodes in Results:", results.violations[0].nodes);

        await browser.close();

        fs.unlinkSync(filePath);

        res.json(results.violations);
    } catch (error) {
        console.error("Error scanning with Pa11y:", error);
        res.status(500).json({ error: "Failed to scan the website" });
    }
})

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});