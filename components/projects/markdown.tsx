import Image from "next/image";
import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { projectImageUrl } from "@/lib/images";

/**
 * Case-study Markdown (body_md). Rendered on the server. Raw HTML is not
 * allowed (react-markdown escapes it by default), so admin content can't
 * inject scripts. Headings get ids (rehype-slug) for in-page links.
 */
const components: Components = {
  h2: ({ children, id }) => (
    <h2 id={id} className="mt-14 scroll-mt-20 text-h3 font-semibold tracking-tight first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children, id }) => (
    <h3 id={id} className="mt-10 scroll-mt-20 text-lg font-semibold">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mt-4 leading-relaxed text-pretty text-muted-foreground">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground marker:text-signal">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-4 list-decimal space-y-2 pl-5 text-muted-foreground marker:text-signal">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  blockquote: ({ children }) => (
    <blockquote className="mt-4 border-l-2 border-signal bg-sunken/60 px-5 py-3 font-mono text-sm text-foreground [&>p]:mt-0 [&>p]:text-foreground">
      {children}
    </blockquote>
  ),
  code: ({ children }) => (
    <code className="rounded-sm border border-line bg-sunken px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
      {children}
    </code>
  ),
  a: ({ href, children }) => {
    const external = !!href && /^https?:\/\//.test(href);
    const cls =
      "text-foreground underline decoration-signal/60 underline-offset-4 transition-colors hover:text-signal";
    return external ? (
      <a href={href} target="_blank" rel="noopener" className={cls}>
        {children}
      </a>
    ) : (
      <Link href={href ?? "#"} className={cls}>
        {children}
      </Link>
    );
  },
  img: ({ src, alt }) => {
    const url = typeof src === "string" ? projectImageUrl(src) : null;
    if (!url) return null;
    return (
      <span className="mt-6 block overflow-hidden rounded-xl border border-line bg-sunken">
        <Image
          src={url}
          alt={alt ?? ""}
          width={1200}
          height={675}
          sizes="(min-width: 768px) 768px, 100vw"
          className="h-auto w-full"
          unoptimized={url.endsWith(".svg")}
        />
      </span>
    );
  },
  table: ({ children }) => (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-line-strong px-3 py-2 font-medium">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border-b border-line px-3 py-2 text-muted-foreground">{children}</td>
  ),
  hr: () => <hr className="my-10 border-line" />,
};

export function Markdown({ source }: { source: string }) {
  return (
    <div className="text-base">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        components={components}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
