import { ProtectedRoute } from "@/components/ProtectedRoute";
import { EditRecipePage } from "@/components/pages/EditRecipePage";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const metadata = {
  title: "Edit Recipe",
};

export default async function EditRecipeRoute({ params }: PageProps) {
  const { id } = await params;

  return (
    <ProtectedRoute>
      <EditRecipePage recipeId={id} />
    </ProtectedRoute>
  );
}