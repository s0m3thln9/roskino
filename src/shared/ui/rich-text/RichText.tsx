import type { ReactNode } from 'react';

const BOLD = /\*\*(.+?)\*\*/s;
const LINK = /\[([^\[\]\r\n]+)\]\(((?:[^\s()]|\([^\s()]*\))+)\)/g;

type RichTextProps = {
  text: string;
  allowBold?: boolean;
};

function renderLinks(text: string) {
  const parts: ReactNode[] = [];
  let end = 0;

  for (const match of text.matchAll(LINK)) {
    const [markup, label, href] = match;
    const isLocal = href.startsWith('#') || /^\/(?![/\\])/.test(href);
    const isWebUrl = /^https?:\/\//i.test(href) && URL.canParse(href);
    if (!isLocal && !isWebUrl) continue;

    parts.push(
      text.slice(end, match.index),
      <a key={match.index} href={href} className="underline hover:opacity-70">
        {label}
      </a>,
    );
    end = match.index + markup.length;
  }

  parts.push(text.slice(end));
  return parts;
}

export function RichText({ text, allowBold = true }: RichTextProps) {
  if (!allowBold) return renderLinks(text);

  return text.split(BOLD).map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} className="font-semibold text-black">
        {renderLinks(part)}
      </strong>
    ) : (
      renderLinks(part)
    ),
  );
}
