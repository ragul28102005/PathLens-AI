
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const app = express();

app.use(cors());
app.use(express.json({ limit: "15mb" }));

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("ERROR: GEMINI_API_KEY is missing in .env file");
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey: apiKey,
});

app.get("/", (req, res) => {
  res.send("PathLens AI Backend is Running!");
});

app.post("/analyze-image", async (req, res) => {
  console.log("Image analysis request received");

  try {
    const { image, mimeType } = req.body;

    if (!image || !mimeType) {
      return res.status(400).json({
        error: "Image and mimeType are required",
      });
    }

    console.log("Image received");
    console.log("Mime type:", mimeType);
    console.log("Image size:", image.length);

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: image,
              },
            },
            {
              text: "You are PathLens AI, a smart vision assistant for visually impaired people. Describe the image in simple English. Identify visible objects, surroundings, and possible obstacles. Be concise and do not claim exact distances or guarantee safety.",
            },
          ],
        },
      ],
    });

    const description = response.text;

    if (!description) {
      throw new Error("Gemini returned an empty response");
    }

    console.log("Gemini analysis successful");

    return res.status(200).json({
      success: true,
      description: description,
    });

  } catch (error) {
    console.error("GEMINI ERROR:", error);

    return res.status(500).json({
      success: false,
      error: error.message || "Gemini AI analysis failed",
    });
  }
});

const PORT = 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("PathLens AI Backend running on port " + PORT);
});
