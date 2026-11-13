import { notFound } from "next/navigation";
import { ArticleDetail } from "@/components/publication-detail";
import { publishedContent } from "@/lib/published-content";
import { pageMetadata } from "@/lib/site";
export const dynamicParams = false;
export function generateStaticParams() {
  return (publishedContent()?.articles || []).map((article) => ({
    slug: article.slug,
  }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = publishedContent()?.articles.find(
    (item) => item.slug === slug,
  );
  return article
    ? pageMetadata(
        article.title,
        article.summary || article.question,
        `/articulos/${slug}/`,
      )
    : {};
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = publishedContent()?.articles.find(
    (item) => item.slug === slug,
  );
  if (!article) notFound();
  return <ArticleDetail article={article} />;
}
