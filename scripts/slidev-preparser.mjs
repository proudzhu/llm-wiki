import { fromMarkdown } from 'mdast-util-from-markdown';
import { math } from 'micromark-extension-math';
import { mathFromMarkdown } from 'mdast-util-math';

const escapeAttribute = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
const parse = content => fromMarkdown(content, { extensions: [math()], mdastExtensions: [mathFromMarkdown()] });

function visit(node, content, offset, replacements) {
  if (node.type === 'inlineMath' || node.type === 'math') {
    const display = node.type === 'math' || content.slice(node.position.start.offset, node.position.end.offset).startsWith('$$') ? ' display' : '';
    replacements.push([offset + node.position.start.offset, offset + node.position.end.offset, `<WikiMath${display} tex="${escapeAttribute(node.value)}" />`]);
    return;
  }
  if (node.type === 'html') {
    // HTML component attributes stay verbatim; only their text bodies are
    // parsed as Markdown. Inline/fenced code is skipped as a single token.
    let cursor = node.position.start.offset;
    for (const match of node.value.matchAll(/<\/?[A-Za-z][^>]*>|`+[^`]*`+/g)) {
      const end = node.position.start.offset + match.index;
      if (end > cursor) visit(parse(content.slice(cursor, end)), content, offset + cursor, replacements);
      cursor = node.position.start.offset + match.index + match[0].length;
    }
    const end = node.position.end.offset;
    if (end > cursor) visit(parse(content.slice(cursor, end)), content, offset + cursor, replacements);
    return;
  }
  node.children?.forEach(child => visit(child, content, offset, replacements));
}

/** Replace Markdown math nodes, including component-body text, without touching attributes/code. */
export function transformMath(content) {
  const replacements = [];
  visit(parse(content), content, 0, replacements);
  const transformed = replacements.sort((a, b) => b[0] - a[0]).reduce((text, [start, end, replacement]) => text.slice(0, start) + replacement + text.slice(end), content);
  return transformed.replace(/<wiki-meta>/g, '<div class="wiki-meta">').replace(/<\/wiki-meta>/g, '</div>');
}
