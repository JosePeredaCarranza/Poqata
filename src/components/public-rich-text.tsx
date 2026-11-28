import type { ReactNode } from "react";
import type { PublicRichText } from "@/lib/publications";
import "./public-rich-text.css";
export function PublicRichTextView({ nodes }: { nodes: PublicRichText[] }) {
  return nodes.map((node, index) => {
    const children = node.children ? (
      <PublicRichTextView nodes={node.children} />
    ) : null;
    switch (node.type) {
      case "text": {
        let text: ReactNode = node.text || "";
        const format = node.format || 0;
        if (format & 1) text = <strong>{text}</strong>;
        if (format & 2) text = <em>{text}</em>;
        if (format & 8) text = <u>{text}</u>;
        if (format & 4) text = <s>{text}</s>;
        if (format & 16) text = <code>{text}</code>;
        if (format & 32) text = <sub>{text}</sub>;
        if (format & 64) text = <sup>{text}</sup>;
        return <span key={index}>{text}</span>;
      }
      case "paragraph":
        return <p key={index}>{children}</p>;
      case "heading":
        return node.tag === "h3" ? (
          <h3 key={index}>{children}</h3>
        ) : (
          <h2 key={index}>{children}</h2>
        );
      case "quote":
        return <blockquote key={index}>{children}</blockquote>;
      case "list":
        return node.tag === "ol" ? (
          <ol key={index}>{children}</ol>
        ) : (
          <ul key={index}>{children}</ul>
        );
      case "listitem":
        return <li key={index}>{children}</li>;
      case "linebreak":
        return <br key={index} />;
      case "rule":
        return <hr key={index} />;
      case "link":
        return typeof node.url === "string" &&
          (/^https?:\/\//i.test(node.url) || /^\/(?!\/)/.test(node.url)) ? (
          <a key={index} href={node.url} rel="noreferrer">
            {children}
          </a>
        ) : (
          <span key={index}>{children}</span>
        );
      default:
        return null;
    }
  });
}
