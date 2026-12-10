import { createFileRoute } from '@tanstack/react-router';
import { blogSource } from '@/lib/source';

function escapeXml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export const Route = createFileRoute('/rss.xml')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const posts = [...blogSource.getPages()].sort((a, b) => {
          const dateA = new Date((a.data as { date?: string | Date }).date ?? 0).getTime();
          const dateB = new Date((b.data as { date?: string | Date }).date ?? 0).getTime();
          return dateB - dateA;
        });

        const items = posts
          .map((post) => {
            const url = `${origin}${post.url}`;
            const date = (post.data as { date?: string | Date }).date
              ? new Date((post.data as { date: string | Date }).date).toUTCString()
              : new Date().toUTCString();
            return `    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid>${escapeXml(url)}</guid>
      <pubDate>${date}</pubDate>
      <description>${escapeXml(post.data.description ?? '')}</description>
    </item>`;
          })
          .join('\n');

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Zev Language Blog</title>
    <link>${escapeXml(origin)}/blog</link>
    <description>Release notes, architecture deep dives, and updates from the Zev team.</description>
${items}
  </channel>
</rss>`;

        return new Response(xml, {
          headers: {
            'Content-Type': 'application/rss+xml; charset=utf-8',
          },
        });
      },
    },
  },
});
