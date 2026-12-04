import React from 'react';

function sanitizeHref(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function renderInlineMarkdown(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${partIdx++}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-gray-900">
          {renderInlineMarkdown(token.slice(2, -2), `${key}-b`)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic">
          {renderInlineMarkdown(token.slice(1, -1), `${key}-i`)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-800 text-sm font-mono"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('![')) {
      const m = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(token);
      if (m) {
        const safeSrc = sanitizeHref(m[2]);
        if (safeSrc) {
          nodes.push(
            <img
              key={key}
              src={safeSrc}
              alt={m[1]}
              className="rounded-xl max-w-full my-3 border border-gray-200"
            />
          );
        }
      }
    } else if (token.startsWith('[')) {
      const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (m) {
        const safeUrl = sanitizeHref(m[2]);
        if (safeUrl) {
          nodes.push(
            <a
              key={key}
              href={safeUrl}
              target={safeUrl.startsWith('/') ? undefined : '_blank'}
              rel={safeUrl.startsWith('/') ? undefined : 'noopener noreferrer'}
              className="text-blue-600 underline hover:text-blue-800"
            >
              {m[1]}
            </a>
          );
        } else {
          nodes.push(m[1]);
        }
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

export const SafeMarkdown: React.FC<{ content: string }> = ({ content }) => {
  const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      elements.push(<hr key={`hr-${i}`} className="my-6 border-gray-200" />);
      i++;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      elements.push(
        <h3 key={`h3-${i}`} className="text-lg font-semibold text-gray-900 mt-5 mb-2">
          {renderInlineMarkdown(trimmed.slice(4), `h3-${i}`)}
        </h3>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      elements.push(
        <h2 key={`h2-${i}`} className="text-2xl font-bold text-gray-900 mt-7 mb-3 border-b border-gray-100 pb-2">
          {renderInlineMarkdown(trimmed.slice(3), `h2-${i}`)}
        </h2>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      elements.push(
        <h1 key={`h1-${i}`} className="text-3xl font-bold text-gray-900 mb-4">
          {renderInlineMarkdown(trimmed.slice(2), `h1-${i}`)}
        </h1>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <blockquote
          key={`bq-${i}`}
          className="border-r-4 border-blue-500 bg-blue-50/70 pr-4 pl-3 py-3 my-4 rounded-l-lg text-gray-700"
        >
          {renderInlineMarkdown(quoteLines.join(' '), `bq-${i}`)}
        </blockquote>
      );
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="list-disc pr-6 my-3 space-y-1.5 text-gray-700 leading-relaxed">
          {items.map((item, idx) => (
            <li key={`uli-${i}-${idx}`}>{renderInlineMarkdown(item, `uli-${i}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="list-decimal pr-6 my-3 space-y-1.5 text-gray-700 leading-relaxed">
          {items.map((item, idx) => (
            <li key={`oli-${i}-${idx}`}>{renderInlineMarkdown(item, `oli-${i}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,3}\s|[-*]\s|\d+\.\s|>\s|---+$)/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i].trim());
      i++;
    }
    elements.push(
      <p key={`p-${i}`} className="text-gray-700 leading-7 my-3">
        {renderInlineMarkdown(paragraphLines.join(' '), `p-${i}`)}
      </p>
    );
  }

  return <div dir="rtl" className="max-w-none">{elements}</div>;
};
