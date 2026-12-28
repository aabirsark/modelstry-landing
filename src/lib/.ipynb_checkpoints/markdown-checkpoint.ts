import { marked } from 'marked';

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface ParsedMarkdown {
  title: string;
  lastUpdated?: string;
  toc: TocItem[];
  htmlContent: string;
  rawText: string;
}

export function parseMarkdownFile(rawMarkdown: string): ParsedMarkdown {
  // Replace template variables
  let processed = rawMarkdown
    .replaceAll('{{SUPPORT_EMAIL}}', 'support@modelstry.com')
    .replaceAll('{{PRIVACY_POLICY_URL}}', '/privacy')
    .replaceAll('{{TERMS_URL}}', '/terms')
    .replaceAll('{{GOVERNING_LAW}}', 'the State of Delaware, USA')
    .replaceAll('{{ENTITY_ADDRESS}}', 'Vibez Ink LLC, 1209 North Orange St, Wilmington, DE 19801')
    .replaceAll('{{RETENTION_PERIOD}}', 'Account data is deleted immediately upon request. System backups and server logs are automatically purged within 30 days.');

  // Extract title (first # heading)
  const titleMatch = processed.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : 'Document';

  // Strip top H1 from body content to avoid duplicate title in hero and body
  processed = processed.replace(/^#\s+.+$/m, '').trim();

  // Extract last updated date if present
  const updatedMatch = processed.match(/\*\*Last Updated:\s*([^*]+)\*\*/i);
  const lastUpdated = updatedMatch ? updatedMatch[1].trim() : undefined;

  // Extract headings for Table of Contents
  const toc: TocItem[] = [];
  const headingCounts = new Map<string, number>();

  // Custom marked renderer to inject IDs into headings
  const renderer = new marked.Renderer();

  renderer.heading = ({ text, depth }: { text: string; depth: number }) => {
    // Remove HTML tags for clean slug and clean TOC text
    const plainText = text.replace(/<[^>]*>/g, '').trim();
    
    let slug = plainText
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-');
    
    if (!slug) slug = `heading-${depth}`;

    // Handle duplicates
    const count = headingCounts.get(slug) || 0;
    headingCounts.set(slug, count + 1);
    const finalId = count > 0 ? `${slug}-${count}` : slug;

    // Collect TOC items for h2 and h3
    if (depth === 2 || depth === 3) {
      toc.push({
        id: finalId,
        text: plainText,
        level: depth,
      });
    }

    return `<h${depth} id="${finalId}" class="scroll-mt-28 group relative">${text} <a href="#${finalId}" class="opacity-0 group-hover:opacity-100 text-purple-400/60 hover:text-purple-400 transition-opacity ml-2 text-sm font-normal">#</a></h${depth}>`;
  };

  renderer.link = ({ href, title, text }: { href: string; title?: string | null; text: string }) => {
    const titleAttr = title ? ` title="${title}"` : '';
    const isExternal = href.startsWith('http');
    const targetAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${href}"${titleAttr}${targetAttr} class="text-purple-400 hover:text-purple-300 underline underline-offset-4 decoration-purple-500/40 hover:decoration-purple-400 transition-colors">${text}</a>`;
  };

  renderer.table = (token) => {
    const headerHtml = token.header.map(cell => `<th class="px-4 py-3 bg-white/5 text-left text-xs font-semibold text-purple-300 uppercase tracking-wider border-b border-white/10">${marked.parseInline(cell.text)}</th>`).join('');
    const rowsHtml = token.rows.map(row => {
      const cells = row.map(cell => `<td class="px-4 py-3 text-sm text-gray-300 border-b border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-colors">${marked.parseInline(cell.text)}</td>`).join('');
      return `<tr class="transition-colors hover:bg-white/[0.02]">${cells}</tr>`;
    }).join('');

    return `
      <div class="my-6 w-full overflow-x-auto rounded-xl border border-white/10 bg-black/40 shadow-xl backdrop-blur-md">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr>${headerHtml}</tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    `;
  };

  const htmlContent = marked.parse(processed, { renderer }) as string;

  return {
    title,
    lastUpdated,
    toc,
    htmlContent,
    rawText: processed,
  };
}
