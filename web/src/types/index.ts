export interface PublicCook {
  _id: string;
  name: string;
  avatar?: string;
  createdAt?: string;
  recipeCount?: number;
  bookmarkCount?: number;
}

export interface User {
  _id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  avatar?: string;
  bookmarks: Recipe[];
}

export interface Recipe {
  _id: string;
  name: string;
  ingredients: string[];
  instructions: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: "Easy" | "Medium" | "Hard";
  cuisine: string;
  caloriesPerServing: number;
  tags: string[];
  mealType: string[];
  image: string;
  rating: number;
  ratingCount?: number;
  userRating?: number | null;
  postedBy: {
    _id: string;
    name: string;
    avatar?: string;
    email?: string;
  };
  isSeeded: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecipeListResponse {
  recipes: Recipe[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  filters: {
    search: string;
    cuisine: string;
    difficulty: string;
    mealType: string;
    maxTime: number | "";
    sort: string;
  };
}

export interface RecipeFacets {
  cuisines: string[];
  mealTypes: string[];
  difficulties: string[];
}

export interface RecipeComment {
  _id: string;
  body: string;
  createdAt: string;
  user: {
    _id: string;
    name: string;
    avatar?: string;
  };
}

export interface RecipeNote {
  _id: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChefRecipeList {
  recipes: Recipe[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}