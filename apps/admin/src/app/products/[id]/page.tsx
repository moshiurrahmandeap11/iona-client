import { ProductEditorView } from "@/modules/catalog";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductEditorView productId={id} />;
}
