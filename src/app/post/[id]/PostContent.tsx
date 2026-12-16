"use client";

import Link from "next/link";
import { useState } from "react";
import WalineComments from "./Waline";

type Post = {
  id: string;
  title: string;
  date: string;
  tags: string[];
  content: string;
  author?: string;
};

function ShareButtons({
  title,
  url,
}: {
  title: string;
  url: string;
}) {
  const [showWeChat, setShowWeChat] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({ title, text: `分享: ${title}`, url })
        .catch(() => {});
    } else {
      void copyLink();
    }
  };

  const copyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement("textarea");
        input.value = url;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        const copied = document.execCommand("copy");
        input.remove();
        if (!copied) throw new Error("Copy failed");
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("复制文章链接：", url);
    }
  };

  const shareWeibo = () =>
    window.open(
      `https://service.weibo.com/share/share.php?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
      "_blank"
    );
  const shareTwitter = () =>
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
      "_blank"
    );

  return (
    <div
      className="mt-10 pt-6"
      style={{ borderTop: "1px solid #333" }}
    >
      <div className="flex items-center justify-center gap-4 flex-wrap">
        <span style={{ color: "#666" }}>分享:</span>
        <button
          onClick={() => setShowWeChat(true)}
          style={{
            padding: "8px 16px",
            background: "#07c160",
            color: "#fff",
            border: "none",
          }}
        >
          微信转发
        </button>
        <button
          onClick={copyLink}
          style={{ padding: "8px 16px", background: "#333", color: "#fff", border: "none" }}
        >
          {copied ? "链接已复制" : "复制链接"}
        </button>
        <button
          onClick={handleShare}
          style={{ padding: "8px 16px", background: "#444", color: "#fff", border: "none" }}
        >
          分享 / 复制
        </button>
        <button
          onClick={shareWeibo}
          style={{
            padding: "8px 16px",
            background: "#e6162d",
            color: "#fff",
            border: "none",
          }}
        >
          微博
        </button>
        <button
          onClick={shareTwitter}
          style={{
            padding: "8px 16px",
            background: "#1da1f2",
            color: "#fff",
            border: "none",
          }}
        >
          X/Twitter
        </button>
      </div>
      {showWeChat && (
        <div
          role="presentation"
          onClick={() => setShowWeChat(false)}
          style={{ position: "fixed", inset: 0, zIndex: 50, display: "grid", placeItems: "center", padding: 24, background: "rgba(0,0,0,.72)" }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="wechat-share-title"
            onClick={(event) => event.stopPropagation()}
            style={{ width: "min(100%, 360px)", padding: 24, borderRadius: 12, background: "#fff", color: "#222", textAlign: "center" }}
          >
            <button
              onClick={() => setShowWeChat(false)}
              aria-label="关闭"
              style={{ float: "right", border: 0, background: "transparent", fontSize: 22, color: "#666" }}
            >×</button>
            <h2 id="wechat-share-title" style={{ margin: "8px 0 12px", fontSize: 20 }}>微信转发文章</h2>
            <p style={{ margin: "0 0 16px", color: "#666", fontSize: 14 }}>用微信扫一扫打开文章，再通过微信右上角菜单转发。</p>
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(url)}`}
              alt="文章链接二维码"
              width="240"
              height="240"
              style={{ display: "block", width: 240, height: 240, maxWidth: "100%", margin: "0 auto 16px" }}
            />
            <button
              onClick={copyLink}
              style={{ padding: "10px 18px", border: 0, borderRadius: 6, background: "#07c160", color: "#fff" }}
            >
              {copied ? "链接已复制" : "复制文章链接"}
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

export default function PostContent({
  post,
  pageUrl,
}: {
  post: Post;
  pageUrl: string;
}) {
  // 检查 content 是否包含 HTML 标签
  const isHTML =
    /<[a-z][\s\S]*?>/i.test(post.content) &&
    post.content.includes("<");

  return (
    <article className="max-w-[720px] mx-auto pb-16">
      <Link
        href="/"
        className="inline-block text-sm mb-8 hover:opacity-70"
        style={{ color: "#888" }}
      >
        &larr; 返回首页
      </Link>
      <header className="mb-8">
        <div
          className="flex items-center gap-3 mb-4 text-sm"
          style={{ color: "#888" }}
        >
          <time>{post.date}</time>
          <span>&middot;</span>
          <span>作者: {post.author || "Eirian"}</span>
          {post.tags.length > 0 && (
            <>
              <span>&middot;</span>
              <span>{post.tags.join(", ")}</span>
            </>
          )}
        </div>
        <h1
          className="text-3xl md:text-4xl font-serif"
          style={{ color: "#e5e5e5" }}
        >
          {post.title}
        </h1>
      </header>
      <div className="article-card p-8 md:p-10">
        {isHTML ? (
          // TipTap HTML 渲染
          <div
            className="rich-content"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        ) : (
          // 兼容旧版纯文本/Markdown 渲染
          <div className="rich-content">
            {renderLegacyContent(post.content)}
          </div>
        )}
        <div className="cross-divider mt-10 pt-6"></div>
      </div>
      <ShareButtons title={post.title} url={pageUrl} />
      <WalineComments />
      <nav className="mt-10 text-center">
        <Link
          href="/"
          style={{ color: "#888", textDecoration: "underline" }}
        >
          &larr; 返回首页
        </Link>
      </nav>
    </article>
  );
}

// 兼容旧版 Markdown 内容
function renderLegacyContent(content: string) {
  const lines = content.split("\n\n");
  const elements: React.ReactNode[] = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    if (trimmed.startsWith("## ")) {
      elements.push(<h2 key={index}>{trimmed.slice(3)}</h2>);
      return;
    }
    if (trimmed.startsWith("### ")) {
      elements.push(<h3 key={index}>{trimmed.slice(4)}</h3>);
      return;
    }
    if (trimmed === "---") {
      elements.push(<hr key={index} />);
      return;
    }

    const imageMatch = trimmed.match(/^!\[(.*)\]\((.+)\)$/);
    if (imageMatch) {
      elements.push(
        <figure key={index} className="my-8">
          <img
            src={imageMatch[2]}
            alt={imageMatch[1]}
            className="max-w-full h-auto"
          />
          {imageMatch[1] && (
            <figcaption
              className="text-sm mt-2 text-center"
              style={{ color: "#666" }}
            >
              {imageMatch[1]}
            </figcaption>
          )}
        </figure>
      );
      return;
    }

    if (trimmed.startsWith("<video ")) {
      const srcMatch = trimmed.match(/src="([^"]+)"/);
      if (srcMatch)
        elements.push(
          <video
            key={index}
            src={srcMatch[1]}
            controls
            className="max-w-full h-auto my-6"
          />
        );
      return;
    }
    if (trimmed.startsWith("<audio ")) {
      const srcMatch = trimmed.match(/src="([^"]+)"/);
      if (srcMatch)
        elements.push(
          <audio
            key={index}
            src={srcMatch[1]}
            controls
            className="w-full my-4"
          />
        );
      return;
    }
    if (trimmed.startsWith("> ")) {
      elements.push(<blockquote key={index}>{trimmed.slice(2)}</blockquote>);
      return;
    }

    elements.push(<p key={index}>{trimmed}</p>);
  });

  return elements;
}
