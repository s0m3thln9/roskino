import { defaultTreeAdapter, parseFragment, type DefaultTreeAdapterTypes } from 'parse5';
import { createElement, Fragment, type ReactNode } from 'react';

const LINK_CLASS = 'underline hover:opacity-70';
const LOCAL_ORIGIN = 'https://local.invalid';
const INLINE_TAGS = new Set([
  'b',
  'code',
  'del',
  'em',
  'i',
  'ins',
  'mark',
  's',
  'small',
  'strong',
  'sub',
  'sup',
  'u',
]);
const HIDDEN_TAGS = new Set(['script', 'style', 'iframe', 'object', 'template']);

type RichTextProps = {
  text: string;
  boldClassName?: string;
};

function isAllowedHref(href: string) {
  if (/^https?:\/\//i.test(href)) return URL.canParse(href);
  if (href.startsWith('#')) return true;

  return (
    /^\/(?![/\\])/.test(href) &&
    URL.canParse(href, LOCAL_ORIGIN) &&
    new URL(href, LOCAL_ORIGIN).origin === LOCAL_ORIGIN
  );
}

function renderInlineNode(
  node: DefaultTreeAdapterTypes.ChildNode,
  boldClassName: string | undefined,
): ReactNode {
  if (defaultTreeAdapter.isTextNode(node)) {
    return node.value;
  }
  if (
    !defaultTreeAdapter.isElementNode(node) ||
    node.namespaceURI !== 'http://www.w3.org/1999/xhtml' ||
    HIDDEN_TAGS.has(node.tagName)
  ) {
    return null;
  }

  const { tagName } = node;
  if (tagName === 'br') return <br />;

  const children = renderInlineNodes(node.childNodes, boldClassName);
  if (tagName === 'a') {
    const href = node.attrs.find((attribute) => attribute.name === 'href')?.value.trim();
    return href && isAllowedHref(href) ? (
      <a href={href} className={LINK_CLASS}>
        {children}
      </a>
    ) : (
      children
    );
  }

  if (!INLINE_TAGS.has(tagName)) return children;

  const className = tagName === 'b' || tagName === 'strong' ? boldClassName : undefined;
  return createElement(tagName, { className }, children);
}

function renderInlineNodes(
  nodes: DefaultTreeAdapterTypes.ChildNode[],
  boldClassName: string | undefined,
) {
  return nodes.map((node, index) => (
    <Fragment key={index}>{renderInlineNode(node, boldClassName)}</Fragment>
  ));
}

export function RichText({ text, boldClassName }: RichTextProps) {
  return renderInlineNodes(parseFragment(text).childNodes, boldClassName);
}
