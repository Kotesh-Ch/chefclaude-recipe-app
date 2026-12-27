import { useState } from "react";
import Markdown from "react-markdown";

export default function App() {
  const [ingredients, setIngredients] = useState([]);
  const [input, setInput] = useState("");
  const [recipe, setRecipe] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function addIngredient(e) {
    e.preventDefault();
    const item = input.trim();
    const exists = ingredients.some((i) => i.toLowerCase() === item.toLowerCase());
    if (item && !exists) setIngredients([...ingredients, item]);
    setInput("");
  }

  function removeIngredient(item) {
    setIngredients(ingredients.filter((i) => i !== item));
  }

  async function getRecipe() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setRecipe(data.recipe);
    } catch {
      setError("Couldn't get a recipe. Check that the server is running and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header><span aria-hidden="true"></span> Chef Claude</header>
      <main>
        <form onSubmit={addIngredient}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. orange"
            aria-label="Add ingredient"
            maxLength={40}
          />
          <button>+ Add ingredient</button>
        </form>

        {ingredients.length > 0 && (
          <section>
            <h2>Ingredients in hand:</h2>
            <ul>
              {ingredients.map((item) => (
                <li key={item}>
                  {item}
                  <button className="remove" onClick={() => removeIngredient(item)} aria-label={`Remove ${item}`}>×</button>
                </li>
              ))}
            </ul>
            <div className="ready">
              <div>
                <h3>Ready for a recipe?</h3>
                <p>Generate a recipe from your list of ingredients</p>
              </div>
              <button className="get" onClick={getRecipe} disabled={loading}>
                {loading ? "Cooking…" : "Get a recipe"}
              </button>
            </div>
          </section>
        )}

        <div aria-live="polite">
          {loading && (
            <div className="loader">
              <div className="pan" aria-hidden="true">🍳</div>
              <p>Chef Claude is cooking your recipe…</p>
              <div className="dots" aria-hidden="true">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
          {error && <p className="error">{error}</p>}
          {!loading && recipe && (
            <article>
              <p>Chef Claude recommends:</p>
              <Markdown>{recipe}</Markdown>
            </article>
          )}
        </div>
      </main>
    </>
  );
}
