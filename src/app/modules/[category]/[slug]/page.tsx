import { notFound } from "next/navigation";
import { getModuleDetailBySlug } from "@/lib/catalog-queries";
import { ModuleDetailView } from "@/components/ModuleDetailView";

export const dynamic = "force-dynamic";

export default async function ModuleDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const mod = getModuleDetailBySlug(category, slug);
  if (!mod) notFound();

  return <ModuleDetailView mod={mod} />;
}
