import { Link, useNavigate } from "react-router-dom";

export const NotFound = () => {
  const navigate = useNavigate();

  const goToRecipes = () => {
    if (window.location.pathname === "/") {
      document.getElementById("recipes")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    navigate("/");
    window.setTimeout(() => {
      document.getElementById("recipes")?.scrollIntoView({ behavior: "smooth" });
    }, 300);
  };

  return (
    <div className="recipe_detail_page_wrap">
      <div className="recipe_not_found app_not_found">
        <p className="app_not_found_code" aria-hidden="true">
          404
        </p>
        <h1>Page not found</h1>
        <p>
          We couldn&apos;t find that page. It may have moved or the link might be
          wrong.
        </p>
        <div className="app_not_found_actions">
          <Link to="/" className="recipe_primary_link">
            Back to home
          </Link>
          <button
            type="button"
            className="recipe_primary_link recipe_primary_link--button app_not_found_secondary"
            onClick={goToRecipes}
          >
            Browse recipes
          </button>
        </div>
      </div>
    </div>
  );
};