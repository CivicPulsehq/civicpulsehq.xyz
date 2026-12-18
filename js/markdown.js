/**
 * Lightweight, safe Markdown-to-HTML renderer for CivicPulse articles.
 * Supports headings (#, ##, ###), paragraphs, **bold**, *italic*, `code`,
 * [links](url), ![caption](image-path) figures, blockquotes, lists, and --- rules.
 */
(function (global) {
  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    const trimmed = (url || '').trim();
    if (
      trimmed.startsWith('/') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('mailto:') ||
      trimmed.startsWith('#')
    ) {
      return trimmed;
    }
    return '#';
  }

  function formatInline(text) {
    let out = escapeHtml(text);
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, label, href) {
      const url = safeUrl(href);
      const external = url.startsWith('http://') || url.startsWith('https://');
      const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
      return '<a href="' + escapeHtml(url) + '"' + attrs + '>' + label + '</a>';
    });
    return out;
  }

  function renderFigure(alt, src) {
    const cleanSrc = safeUrl(src);
    const cleanAlt = escapeHtml(alt || '');
    const caption = cleanAlt ? '<figcaption>' + cleanAlt + '</figcaption>' : '';
    return (
      '<figure class="article-figure">' +
      '<img src="' + escapeHtml(cleanSrc) + '" alt="' + cleanAlt + '" loading="lazy" data-fallback-src="' + escapeHtml(cleanSrc) + '">' +
      caption +
      '</figure>'
    );
  }

  function renderMarkdown(md) {
    const lines = (md || '').replace(/\r\n/g, '\n').split('\n');
    const html = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i].trim();

      if (!line) {
        i++;
        continue;
      }

      if (line === '---' || line === '***') {
        html.push('<hr>');
        i++;
        continue;
      }

      const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (imgMatch) {
        html.push(renderFigure(imgMatch[1], imgMatch[2]));
        i++;
        continue;
      }

      if (line.startsWith('### ')) {
        html.push('<h3>' + formatInline(line.slice(4)) + '</h3>');
        i++;
        continue;
      }
      if (line.startsWith('## ')) {
        html.push('<h2>' + formatInline(line.slice(3)) + '</h2>');
        i++;
        continue;
      }
      if (line.startsWith('# ')) {
        html.push('<h2>' + formatInline(line.slice(2)) + '</h2>');
        i++;
        continue;
      }

      if (line.startsWith('> ')) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith('> ')) {
          quoteLines.push(formatInline(lines[i].trim().slice(2)));
          i++;
        }
        html.push('<blockquote>' + quoteLines.join('<br>') + '</blockquote>');
        continue;
      }

      if (/^[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          items.push('<li>' + formatInline(lines[i].trim().replace(/^[-*]\s+/, '')) + '</li>');
          i++;
        }
        html.push('<ul>' + items.join('') + '</ul>');
        continue;
      }

      if (/^\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push('<li>' + formatInline(lines[i].trim().replace(/^\d+\.\s+/, '')) + '</li>');
          i++;
        }
        html.push('<ol>' + items.join('') + '</ol>');
        continue;
      }

      const paraLines = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        if (
          !cur ||
          cur === '---' ||
          cur === '***' ||
          cur.startsWith('#') ||
          cur.startsWith('> ') ||
          /^[-*]\s+/.test(cur) ||
          /^\d+\.\s+/.test(cur) ||
          /^!\[([^\]]*)\]\(([^)]+)\)$/.test(cur)
        ) {
          break;
        }
        paraLines.push(cur);
        i++;
      }
      html.push('<p>' + formatInline(paraLines.join(' ')) + '</p>');
    }

    return html.join('\n');
  }

  global.CivicMarkdown = {
    render: renderMarkdown,
    escapeHtml: escapeHtml,
    safeUrl: safeUrl
  };
})(window);
