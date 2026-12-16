import Link from "next/link";
import type { Metadata } from "next";
import { posts } from "../../../data/posts";
import PostContent from "./PostContent";

export function generateStaticParams() {
  return posts.map((post) => ({ id: post.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = posts.find((item) => item.id === id);
  if (!post) return {};

  const description = post.content
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
  const imagePath = post.content.match(/<img[^>]+src=["']([^"']+)/i)?.[1];
  const pageUrl = `https://www.eirian.top/post/${id}`;

  return {
    title: post.title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      type: "article",
      url: pageUrl,
      title: post.title,
      description,
      siteName: "Eirian's Thoughts",
      ...(imagePath ? { images: [{ url: imagePath, alt: post.title }] } : {}),
    },
    twitter: {
      card: imagePath ? "summary_large_image" : "summary",
      title: post.title,
      description,
      ...(imagePath ? { images: [imagePath] } : {}),
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = posts.find((p) => p.id === id);
  const pageUrl = `https://www.eirian.top/post/${id}`;

  if (!post) {
    return (
      <div className="text-center py-20">
        <p className="mb-4" style={{ color: '#888' }}>文章不存在</p>
        <Link href="/" style={{ color: '#8b7355', textDecoration: 'underline' }}>
          返回首页
        </Link>
      </div>
    );
  }

  return (
    <PostContent post={post} pageUrl={pageUrl} />
  );
}
