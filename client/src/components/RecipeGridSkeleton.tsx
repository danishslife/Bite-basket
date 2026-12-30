export const RecipeGridSkeleton = ({ count = 8 }: { count?: number }) => {
  return (
    <ul className="menu_list" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <li className="menu_item recipe_skeleton_card" key={index}>
          <div className="recipe_skeleton_image" />
          <div className="recipe_skeleton_body">
            <div className="recipe_skeleton_line recipe_skeleton_line--title" />
            <div className="recipe_skeleton_line recipe_skeleton_line--meta" />
          </div>
        </li>
      ))}
    </ul>
  );
};