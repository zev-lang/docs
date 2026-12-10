import { createFileRoute, Link } from '@tanstack/react-router';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { ArrowRight, Calendar, Rss, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { baseOptions } from '@/lib/layout.shared';
import { blogSource } from '@/lib/source';

export const Route = createFileRoute('/blog/')({
  head: () => ({
    meta: [
      { title: 'Blog — Zev Programming Language' },
      {
        name: 'description',
        content:
          'Release announcements, architecture deep dives, and engineering updates from the Zev programming language team.',
      },
      { property: 'og:title', content: 'Blog — Zev Programming Language' },
      {
        property: 'og:description',
        content:
          'Release announcements, architecture deep dives, and engineering updates from the Zev programming language team.',
      },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: '/zev.png' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:title', content: 'Blog — Zev Programming Language' },
      {
        name: 'twitter:description',
        content:
          'Release announcements, architecture deep dives, and engineering updates from the Zev programming language team.',
      },
    ],
    links: [
      {
        rel: 'alternate',
        type: 'application/rss+xml',
        title: 'Zev Language Blog RSS',
        href: '/rss.xml',
      },
    ],
  }),
  component: BlogIndex,
});

type PostData = {
  title: string;
  description?: string;
  date?: string | Date;
  tags?: string[];
};

function isReleasePost(tags: string[] = []) {
  return tags.some(
    (t) => t.toLowerCase().includes('release') || t.toLowerCase().startsWith('v0.'),
  );
}

function formatPostDate(date?: string | Date) {
  if (!date) return null;
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function BlogIndex() {
  const [filter, setFilter] = useState<'Everything' | 'Articles' | 'Releases'>('Everything');

  const posts = [...blogSource.getPages()].sort((a, b) => {
    const dateA = new Date((a.data as PostData).date ?? 0).getTime();
    const dateB = new Date((b.data as PostData).date ?? 0).getTime();
    return dateB - dateA;
  });

  // Always keep the latest post featured at the top regardless of active tab.
  const latestPost = posts[0];

  // Tabs filter only the post list below (including the latest post).
  const filteredPosts = posts.filter((post) => {
    if (filter === 'Everything') return true;
    const release = isReleasePost((post.data as PostData).tags);
    return filter === 'Releases' ? release : !release;
  });

  return (
    <HomeLayout {...baseOptions()}>
      <main className="flex-1 flex flex-col items-center bg-background w-full pb-24">
        <div className="w-full max-w-4xl mx-auto px-6 pt-16 relative z-10">
          {/* Header */}
          <div className="flex items-end justify-between mb-10 border-b border-border/60 pb-6">
            <div>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-foreground mb-2">
                Blog
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground">
                Release notes, memory-model deep dives, and compiler updates.
              </p>
            </div>
            <a
              href="/rss.xml"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-orange-500 transition-colors font-medium shrink-0"
            >
              <Rss className="w-4 h-4" />
              RSS
            </a>
          </div>

          <div className="flex flex-col gap-12 w-full">
            {/* Featured Latest Post */}
            {latestPost && (() => {
              const pData = latestPost.data as PostData;
              const dateStr = formatPostDate(pData.date);
              const release = isReleasePost(pData.tags);
              return (
                <Link
                  to={latestPost.url}
                  className="group relative flex flex-col p-7 sm:p-9 border border-border/60 rounded-xl hover:border-orange-500/50 transition-all duration-200 bg-card/30 hover:bg-card/50 w-full"
                >
                  <div className="mb-5 flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
                    <Badge variant="brand">
                      <Sparkles className="w-3 h-3" />
                      Latest
                    </Badge>
                    <Badge variant="secondary">{release ? 'Release' : 'Article'}</Badge>
                    {dateStr && (
                      <span className="inline-flex items-center gap-1 font-mono ml-1">
                        <Calendar className="w-3 h-3" />
                        {dateStr}
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-foreground tracking-tight leading-tight group-hover:text-orange-500 transition-colors">
                    {pData.title}
                  </h2>

                  <p className="text-sm sm:text-base text-muted-foreground mb-6 leading-relaxed">
                    {pData.description}
                  </p>

                  <div className="flex items-center justify-between mt-auto pt-2 text-sm text-muted-foreground">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-foreground/80">Zev Team</span>
                      {(pData.tags ?? []).slice(0, 4).map((tag) => (
                        <Badge key={tag} variant="outline" className="font-mono">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="w-8 h-8 rounded-md border border-border/60 flex items-center justify-center group-hover:border-orange-500/60 group-hover:text-orange-500 transition-colors shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              );
            })()}

            {/* Filter Tabs (only filter the post list below) */}
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <div className="flex items-center gap-2" role="tablist" aria-label="Filter posts">
                  {(['Everything', 'Articles', 'Releases'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={filter === tab}
                      onClick={() => setFilter(tab)}
                      className={`text-sm font-medium px-3.5 py-1.5 rounded-md transition-colors cursor-pointer ${
                        filter === tab
                          ? 'bg-orange-500/15 text-orange-500 border border-orange-500/30'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                <span className="text-xs font-mono text-muted-foreground">
                  {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'}
                </span>
              </div>

              {filteredPosts.length === 0 ? (
                <div className="py-12 px-6 text-center border border-dashed border-border/60 rounded-xl text-sm text-muted-foreground">
                  No posts in <span className="font-medium text-foreground">{filter}</span> yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
                  {filteredPosts.map((post) => {
                    const pData = post.data as PostData;
                    const dateStr = formatPostDate(pData.date);
                    const release = isReleasePost(pData.tags);
                    const isLatest = latestPost?.url === post.url;
                    return (
                      <Link
                        key={post.url}
                        to={post.url}
                        className="group flex flex-col p-6 border border-border/60 rounded-xl hover:border-orange-500/50 transition-all duration-200 bg-card/15 hover:bg-card/40"
                      >
                        <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant={release ? 'brand' : 'secondary'}>
                            {release ? 'Release' : 'Article'}
                          </Badge>
                          {isLatest && <Badge variant="outline">Latest</Badge>}
                          {dateStr && <span className="ml-auto font-mono">{dateStr}</span>}
                        </div>

                        <h3 className="text-lg font-bold mb-2 text-foreground group-hover:text-orange-500 transition-colors leading-snug">
                          {pData.title}
                        </h3>

                        <p className="text-sm text-muted-foreground line-clamp-2 mb-5 leading-relaxed">
                          {pData.description}
                        </p>

                        <div className="flex items-center justify-between mt-auto pt-2 text-xs font-mono text-muted-foreground">
                          <span>Zev Team</span>
                          <span className="inline-flex items-center gap-1 group-hover:text-orange-500 transition-colors">
                            Read <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </HomeLayout>
  );
}
