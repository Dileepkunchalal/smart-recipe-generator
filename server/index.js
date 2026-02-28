const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Recipe = require("./models/Recipe");
require("dotenv").config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

app.use(cors());
app.use(express.json());

// 🔹 Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// 🔹 Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/recipes")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log("Mongo Error:", err));

// 🔹 Test Route
app.get("/", (req, res) => {
  res.send("Smart Recipe Generator API Running!");
});

// 🔹 Insert Sample Recipes
async function insertSampleRecipes() {
  try {
    const count = await Recipe.countDocuments();

    if (count === 0) {
      await Recipe.insertMany([
        {
          name: "Tomato Rice",
          ingredients: ["rice", "tomato", "onion", "salt"],
          steps: [
            "Boil rice",
            "Cook tomato and onion",
            "Mix everything",
            "Serve hot"
          ]
        },
        {
          name: "Omelette",
          ingredients: ["egg", "salt", "onion"],
          steps: [
            "Break eggs",
            "Add salt and onion",
            "Cook on pan",
            "Serve hot"
          ]
        }
      ]);

      console.log("Sample Recipes Inserted");
    }
  } catch (err) {
    console.log("Error inserting sample recipes:", err);
  }
}

insertSampleRecipes();

// 🔹 Search Route
app.post("/search", async (req, res) => {
  try {
    const userIngredients = req.body.ingredients;

    if (!userIngredients || userIngredients.length === 0) {
      return res.json([]);
    }

    // 🔍 Search in DB
    const recipes = await Recipe.find({
      ingredients: { $in: userIngredients }
    });

    if (recipes.length > 0) {
      return res.json(recipes);
    }

    console.log("No recipe found in DB. Calling Gemini...");

    // 🤖 Gemini AI Generation
    const prompt = `
Create a simple cooking recipe using these ingredients:
${userIngredients.join(", ")}

Format:
Name:
Ingredients:
Steps:
`;

    const result = await model.generateContent(prompt);
    console.log("Gemini Raw Result:", result);

    const responseGemini = await result.response;
    console.log("Gemini Raw Response:", responseGemini);

    const text = responseGemini.text();
    console.log("Gemini Final Text:", text);

    return res.json([
      {
        name: "AI Generated Recipe",
        ingredients: userIngredients,
        steps: [text],
      },
    ]);

  } catch (error) {
    console.error("Gemini Error:", error);
    return res.status(500).json([]);
  }
});

// 🔹 Start Server
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});