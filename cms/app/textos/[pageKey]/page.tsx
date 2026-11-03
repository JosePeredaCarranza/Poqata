import { notFound } from "next/navigation";
import { PageEditor } from "../../../components/page-editor";
import { getPage } from "../../../lib/editorial";

export default async function EditPage({ params }: { params: Promise<{ pageKey: string }> }) {
  const { pageKey } = await params;
  const page = getPage(pageKey);
  if (!page) notFound();
  return <PageEditor key={page.key} page={page} />;
}
