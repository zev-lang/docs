import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { staticFunctionMiddleware } from '@tanstack/start-static-server-functions';
import { InlineTOC } from 'fumadocs-ui/components/inline-toc';
import { DocsBody } from 'fumadocs-ui/layouts/docs/page';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { ArrowLeft, ArrowRight, Calendar } from 'lucide-react';
import { Suspense, use } from 'react';
import { useMDXComponents } from '@/components/mdx';
import { Badge } from '@/components/ui/badge';
import { baseOptions } from '@/lib/layout.shared';
import { blogDocs, blogSource } from '@/lib/source';

export const Route = createFileRoute('/blog/$')({
  component: Page,
  loader: async ({ params }) => {
    const slugs = params._splat?.split('/') ?? [];
    const data = await loader({ data: slugs });
    await blogDocs.getPage(data.path)?.preload();
    return data;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { title, description, date, tags } = loaderData;
    const pageTitle = `${title} — Zev Blog`;
    const meta: Array<Record<string, string>> = [
      { title: pageTitle },
      { property: 'og:title', content: pageTitle },
      { property: 'og:type', content: 'article' },
      { property: 'og:image', content: '/zev.png' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: pageTitle },
      { name: 'twitter:image', content: '/zev.png' },
    ];
    if (description) {
      meta.push({ name: 'description', content: description });
      meta.push({ property: 'og:description', content: description });
      meta.push({ name: 'twitter:description', content: description });
    }
    if (date) {
      meta.push({
        property: 'article:published_time',
        content: new Date(date).toISOString(),
      });
    }
    for (const tag of tags ?? []) {
      meta.push({ property: 'article:tag', content: tag });
    }
    return { meta };
  },
});

const loader = createServerFn({
  method: 'GET',
})
  .validator((slugs: string[]) => slugs)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: slugs }) => {
    const page = blogSource.getPage(slugs);
    if (!page) throw notFound();

    const sortedPosts = [...blogSource.getPages()].sort((a, b) => {
      const dateA = new Date((a.data as { date?: string | Date }).date ?? 0).getTime();
      const dateB = new Date((b.data as { date?: string | Date }).date ?? 0).getTime();
      return dateB - dateA;
    });

    const currentIndex = sortedPosts.findIndex((p) => p.url === page.url);
    const newerPost = currentIndex > 0 ? sortedPosts[currentIndex - 1] : null;
    const olderPost =
      currentIndex >= 0 && currentIndex < sortedPosts.length - 1
        ? sortedPosts[currentIndex + 1]
        : null;
    const pData = page.data as {
      title: string;
      description?: string;
      date?: string | Date;
      tags?: string[];
    };

    return {
      path: page.path,
      title: pData.title,
      description: pData.description ?? '',
      date: pData.date ? new Date(pData.date).toISOString() : null,
      tags: pData.tags ?? [],
      newerPost: newerPost ? { url: newerPost.url, title: newerPost.data.title } : null,
      olderPost: olderPost ? { url: olderPost.url, title: olderPost.data.title } : null,
    };
  });

function Content({
  path,
  newerPost,
  olderPost,
}: {
  path: string;
  newerPost: { url: string; title: string } | null;
  olderPost: { url: string; title: string } | null;
}) {
  const page = blogDocs.getPage(path);
  if (!page) throw new Error(`unknown page: ${path}`);

  const { toc } = use(page.load());
  const MDX = page.body;
  const data = page as unknown as {
    title: string;
    description?: string;
    data?: { tags?: string[]; date?: string | Date };
  };

  return (
    <main className="flex-1 flex flex-col items-center overflow-x-hidden bg-background w-full pb-28">
      <div className="w-full max-w-4xl mx-auto px-6 pt-16 pb-8 relative z-10">
        <div className="mb-8 border-b border-border/60 pb-6">
          <Link
            to="/blog"
            className="text-sm font-medium text-muted-foreground hover:text-orange-500 transition-colors inline-flex items-center gap-2 mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Blog
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-5">
            {data.data?.tags && (
              <Badge variant="brand" className="uppercase tracking-wider">
                {data.data.tags[0] || 'Release'}
              </Badge>
            )}
            {data.data?.date && (
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(data.data.date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            )}
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-5 leading-tight text-foreground text-balance">
            {page.title}
          </h1>

          <p className="text-lg text-muted-foreground mb-6 leading-relaxed text-balance">
            {page.description}
          </p>

          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground/80">Zev Team</span>
            {(data.data?.tags ?? []).map((tag) => (
              <Badge key={tag} variant="outline" className="font-mono">
                #{tag}
              </Badge>
            ))}
          </div>
        </div>

        {toc.length > 0 && <InlineTOC items={toc} className="mb-4" />}
      </div>

      <div className="w-full max-w-4xl mx-auto px-6 relative z-10">
        <DocsBody>
          <MDX components={useMDXComponents()} />
        </DocsBody>

        {(newerPost || olderPost) && (
          <div className="mt-16 pt-8 border-t border-border/60 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {newerPost ? (
              <Link
                to={newerPost.url}
                className="p-4 rounded-lg border border-border/60 hover:border-orange-500/50 transition-colors"
              >
                <span className="text-xs font-mono text-muted-foreground inline-flex items-center gap-1 mb-1">
                  <ArrowLeft className="w-3 h-3" /> Newer
                </span>
                <p className="font-medium text-sm text-foreground">{newerPost.title}</p>
              </Link>
            ) : (
              <div />
            )}
            {olderPost && (
              <Link
                to={olderPost.url}
                className="p-4 rounded-lg border border-border/60 hover:border-orange-500/50 transition-colors text-right"
              >
                <span className="text-xs font-mono text-muted-foreground inline-flex items-center gap-1 mb-1">
                  Older <ArrowRight className="w-3 h-3" />
                </span>
                <p className="font-medium text-sm text-foreground">{olderPost.title}</p>
              </Link>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function Page() {
  const { path, newerPost, olderPost } = Route.useLoaderData();
  return (
    <HomeLayout {...baseOptions()}>
      <Suspense fallback={<div className="py-24 text-center text-muted-foreground">Loading…</div>}>
        <Content path={path} newerPost={newerPost} olderPost={olderPost} />
      </Suspense>
    </HomeLayout>
  );
}
