import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 font-semibold tracking-tight text-foreground">
          <img src="/zev.png" alt="Zev" className="h-6 w-6 rounded-sm" />
          <span>
            {appName}
            <span className="text-orange-500">.</span>
          </span>
        </span>
      ),
    },
    links: [
      {
        text: 'Docs',
        url: '/docs',
        active: 'nested-url',
        on: 'nav',
      },
      {
        text: 'Blog',
        url: '/blog',
        active: 'nested-url',
        on: 'nav',
      },
    ],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
