import { SupportDetailPageView } from "@/modules/support";

export default async function SupportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SupportDetailPageView threadId={id} />;
}
