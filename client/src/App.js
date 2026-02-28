import { useState } from "react";

function App() {
  const [ingredients, setIngredients] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const searchRecipes = async () => {
    if (!ingredients) return;

    setLoading(true);
    setSearched(true);

    try {
      const response = await fetch("http://localhost:5000/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ingredients: ingredients.split(",").map(item => item.trim())
        }),
      });

      const data = await response.json();
      setRecipes(data);
    } catch (error) {
      console.error("Error fetching recipes:", error);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 to-green-300 flex flex-col items-center p-10">
      
      <h1 className="text-4xl font-bold mb-8 text-green-800">
        🍳 Smart Recipe Generator
      </h1>

      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-lg">
        <input
          type="text"
          placeholder="Enter ingredients (rice, tomato, egg)"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          className="w-full p-3 border rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-green-400"
        />

        <button
          onClick={searchRecipes}
          className="w-full bg-green-600 text-white p-3 rounded-lg hover:bg-green-700 transition"
        >
          Search Recipes
        </button>
      </div>

      <div className="mt-10 w-full max-w-2xl">

        {loading && (
          <p className="text-center text-gray-700 text-lg">
            🔄 Loading recipes...
          </p>
        )}

        {!loading && searched && recipes.length === 0 && (
          <p className="text-center text-red-600 text-lg">
            ❌ No recipes found
          </p>
        )}

        {!loading && Array.isArray(recipes) && recipes.map((recipe) => (
          <div key={recipe._id} className="bg-white p-6 rounded-xl shadow-md mb-6">
            <h2 className="text-2xl font-bold text-green-700 mb-2">
              {recipe.name}
            </h2>

            <p className="mb-2">
              <strong>Ingredients:</strong> {recipe.ingredients.join(", ")}
            </p>

            <p className="font-semibold">Steps:</p>
            <ul className="list-disc list-inside mt-2">
              {recipe.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;