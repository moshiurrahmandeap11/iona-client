import { SupportThreadView } from "@/modules/support";

export default async function SupportThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SupportThreadView threadId={decodeURIComponent(id)} />;
}
