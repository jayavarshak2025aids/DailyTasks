import express from "express";
import ai from "../config/gemini.js";

const router = express.Router();

// Test Route
router.get("/test", (req, res) => {
    res.send("AI ROUTES WORKING SUCCESSFULLY");
});

// Summarize Route
router.post("/summarize", async (req, res) => {
    try {
        const { task } = req.body;
         
        if(isEmpty(task))
        {
            return res.status(400).json({ message: "Task is empty" });
        }

        //chech whether ai returned content or not
        if (!response || !response.text) {
            return res.status(400).json({ message: "Failed to generate summary" });
        }

        //remove unnecessary new lines and spaces from the response text
        const cleanedSummary = response.text.replace(/\n/g, ' ').trim();

        //RESTRICT THE RESPONSE LENGTH 
        const words = cleanedSummary.split(' ');
        const limitedSummary = words.slice(0, 50).join(' ');

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: 'Summarize this task in 50 words or less: ${task}'
        });

        res.json({
            summary: response.text
        });

    } catch (error) {
        console.error("GEMINI ERROR :", error);

        res.status(500).json({
            message: "AI summary failed",
            error: error.message
        });
    }
});

export default router;  