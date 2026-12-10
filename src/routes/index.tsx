import { createFileRoute, Link } from '@tanstack/react-router';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { ArrowRight, Check, Copy, Terminal } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { baseOptions } from '@/lib/layout.shared';

export const Route = createFileRoute('/')({
  component: Home,
});

const EXAMPLES = [
  {
    id: 'hello',
    label: '1. First Program',
    caption: 'No semicolons, clean structs, and explicit `mut` at the call site.',
    code: `use std.io

struct Player {
    name: str,
    score: i64,
}

// \`mut\` is required at both definition and call site
fn add_points(mut p: Player, pts: i64) {
    p.score += pts
}

fn main() {
    var p = Player { name: "Alex", score: 10 }
    add_points(mut p, 32)
    io.println(p.score) // 42
}`,
  },
  {
    id: 'region',
    label: '2. Scoped Region',
    caption: 'Allocate fast temporary buffers in an Arena and free all of them in O(1).',
    code: `use std.io

fn main() {
    // Everything allocated in \`scratch\` is freed at \`}\`
    region scratch = Arena.new(4096) {
        var nums = scratch.alloc<i32>(4)
        nums[0] = 10
        nums[1] = 32
        io.println(nums[0] + nums[1]) // 42
    }
}`,
  },
  {
    id: 'errors',
    label: '3. Error Handling',
    caption: 'Typed `T ! E` error unions with `?` propagation and LIFO `defer`.',
    code: `use std.fs
use std.io

fn read_size(path: str) -> usize ! fs.FsError {
    defer io.println("done checking file")
    let content = fs.read_to_string(path)?
    return ok(content.len())
}

fn main() {
    match read_size("zev.mod") {
        ok(n) => io.println(n),
        err(_) => io.println("could not read file"),
    }
}`,
  },
];

const PILLARS = [
  {
    title: '3-Tier Memory Safety',
    desc: 'Stack values, O(1) scoped region arenas with compile-time view<R> escape checks, and deterministic Drop + move ownership.',
    to: 'guide/memory',
  },
  {
    title: 'Typed T ! E Error Unions',
    desc: 'No hidden exceptions. Propagate errors with ?, handle ok(v) / err(e) exhaustively, and clean up via LIFO defer.',
    to: 'guide/errors',
  },
  {
    title: 'Direct LLVM IR Speed',
    desc: 'Monomorphized generics, ~16 KB release binaries, and C-ABI .so / .dylib / .dll / .a / .h output via zev build --lib.',
    to: 'tooling',
  },
  {
    title: 'Concurrency & SIMD',
    desc: 'Structured task.scope and Channel<T> without async/await function coloring, plus first-class Simd<N, T> vectors.',
    to: 'guide/concurrency-hardware',
  },
  {
    title: 'Batteries-Included Standard Library',
    desc: '31 std.* modules covering Vec<T>, HashMap<K, V>, BinaryHeap<T>, VecDeque<T>, std.io, std.fmt, std.fs, std.net, std.json, and std.process.',
    to: 'stdlib',
  },
  {
    title: 'Experimental @gpu Compute',
    desc: 'Write @gpu compute kernels targeting Vulkan SPIR-V with automatic multi-threaded CPU fallback.',
    to: 'guide/concurrency-hardware',
  },
];

const BENCHMARKS = [
  { name: 'Integer Loop (200M LCG)', zev: '206.3 ms', rust: '212.8 ms', zig: '196.4 ms', c: '208.5 ms' },
  { name: 'Recursive fib(42)', zev: '605.8 ms', rust: '713.1 ms', zig: '678.1 ms', c: '716.3 ms' },
  { name: 'Vec<i64> 5M push + sum', zev: '29.0 ms', rust: '30.3 ms', zig: '31.8 ms', c: '35.1 ms' },
  { name: 'String Building (500K)', zev: '8.9 ms', rust: '5.1 ms', zig: '4.4 ms', c: '4.5 ms' },
  { name: 'File I/O (30× 1MB)', zev: '22.5 ms', rust: '23.8 ms', zig: '22.5 ms', c: '21.0 ms' },
];

const INSTALL_CMDS = {
  unix: 'curl -fsSL https://raw.githubusercontent.com/zev-lang/zev/main/installer/install.sh | sh',
  windows: 'irm https://raw.githubusercontent.com/zev-lang/zev/main/installer/install.ps1 | iex',
};

function Home() {
  const [activeExample, setActiveExample] = useState(0);
  const [osTab, setOsTab] = useState<'unix' | 'windows'>('unix');
  const [copied, setCopied] = useState(false);

  const currentExample = EXAMPLES[activeExample];
  const installCmd = INSTALL_CMDS[osTab];

  const handleCopy = () => {
    void navigator.clipboard?.writeText(installCmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <HomeLayout {...baseOptions()}>
      <main className="flex-1 px-6 py-14 max-w-5xl mx-auto w-full space-y-20">
        {/* Hero */}
        <section className="flex flex-col items-center text-center">
          <Badge variant="outline" className="mb-5 px-3 py-1 font-mono uppercase tracking-wider">
            Zev v0.1.0 · 64-bit Systems Language · CPU · SIMD · @gpu
          </Badge>
          <h1 className="font-bold text-4xl sm:text-5xl tracking-tight mb-4 max-w-3xl text-balance">
            Fast, Memory-Safe Systems Code{' '}
            <span className="text-orange-500">Without Lifetime Soup</span>
          </h1>
          <p className="text-fd-muted-foreground text-base sm:text-lg mb-8 max-w-2xl leading-relaxed">
            Scoped <code>region</code> arenas, explicit call-site intents, typed{' '}
            <code>T ! E</code> error unions, structured concurrency, and direct LLVM IR binaries
            around 16 KB.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            <Link
              to="/docs/$"
              params={{ _splat: '' }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-medium text-sm transition-colors"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/docs/$"
              params={{ _splat: 'guide/syntax' }}
              className="px-5 py-2.5 rounded-lg border border-fd-border font-medium text-sm hover:bg-fd-accent transition-colors"
            >
              Language Tour
            </Link>
            <Link
              to="/blog"
              className="px-5 py-2.5 rounded-lg border border-orange-500/40 text-orange-500 font-medium text-sm hover:bg-orange-500/10 transition-colors"
            >
              v0.1.0 Announcement
            </Link>
          </div>

          {/* Quick Install Bar */}
          <div className="w-full max-w-2xl rounded-xl border border-fd-border bg-fd-card p-3 text-left">
            <div className="flex items-center justify-between border-b border-fd-border pb-2 mb-2.5 px-1">
              <div className="flex items-center gap-1.5 text-xs">
                <Terminal className="w-3.5 h-3.5 text-orange-500" />
                <button
                  type="button"
                  onClick={() => setOsTab('unix')}
                  className={`px-2 py-0.5 rounded font-medium cursor-pointer transition-colors ${
                    osTab === 'unix'
                      ? 'bg-orange-500/15 text-orange-500'
                      : 'text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  Linux &amp; macOS
                </button>
                <button
                  type="button"
                  onClick={() => setOsTab('windows')}
                  className={`px-2 py-0.5 rounded font-medium cursor-pointer transition-colors ${
                    osTab === 'windows'
                      ? 'bg-orange-500/15 text-orange-500'
                      : 'text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  Windows (PowerShell)
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-xs text-fd-muted-foreground hover:text-fd-foreground cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-orange-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="text-xs font-mono text-fd-foreground overflow-x-auto px-1 pb-0.5">
              <code>{installCmd}</code>
            </pre>
          </div>
        </section>

        {/* Beginner-Friendly Interactive First Program */}
        <section className="grid lg:grid-cols-5 gap-6 items-start">
          <div className="lg:col-span-2 space-y-4 text-left">
            <Badge variant="secondary">Readable by Design</Badge>
            <h2 className="font-semibold text-2xl tracking-tight">
              Start Simple, Scale to Systems
            </h2>
            <p className="text-sm text-fd-muted-foreground leading-relaxed">
              No semicolons, no <code>::</code> paths, and no <code>&lt;&apos;a&gt;</code>{' '}
              lifetime annotations. Mutability and ownership transfers are explicit right where you
              call a function.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              {EXAMPLES.map((ex, idx) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setActiveExample(idx)}
                  className={`text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                    activeExample === idx
                      ? 'border-orange-500/50 bg-orange-500/10 text-fd-foreground'
                      : 'border-fd-border bg-fd-card/50 text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  <div className="font-semibold text-sm mb-0.5">{ex.label}</div>
                  <div className="text-fd-muted-foreground">{ex.caption}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="lg:col-span-3 rounded-xl border border-fd-border bg-fd-card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-fd-border bg-fd-muted/30 text-xs font-mono text-fd-muted-foreground">
              <span>src/main.zev</span>
              <span>{currentExample.label}</span>
            </div>
            <pre className="p-4 text-xs sm:text-sm font-mono leading-relaxed text-fd-foreground overflow-x-auto">
              <code>{currentExample.code}</code>
            </pre>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="space-y-6">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="font-semibold text-2xl tracking-tight mb-2">Built for Modern Systems</h2>
            <p className="text-sm text-fd-muted-foreground">
              Everything needed to ship reliable CLI tools, services, and native libraries in{' '}
              <code>v0.1</code>.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PILLARS.map((item) => (
              <Link
                key={item.title}
                to="/docs/$"
                params={{ _splat: item.to }}
                className="p-5 rounded-xl border border-fd-border bg-fd-card hover:border-orange-500/50 hover:bg-fd-accent/40 transition-colors text-left block"
              >
                <h3 className="font-medium text-sm mb-1.5">{item.title}</h3>
                <p className="text-xs text-fd-muted-foreground leading-relaxed">{item.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Measured Benchmarks */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-semibold text-2xl tracking-tight">Measured Release Speed</h2>
              <p className="text-xs text-fd-muted-foreground">
                Best of 3 runs from <code>zev/benchmarks/RESULTS.md</code> (<code>--release</code>{' '}
                binaries ~15.6–16.5 KB).
              </p>
            </div>
            <Link
              to="/docs/$"
              params={{ _splat: 'comparison' }}
              className="text-xs font-medium underline underline-offset-4 text-fd-muted-foreground hover:text-orange-500 transition-colors"
            >
              Full comparison →
            </Link>
          </div>
          <div className="rounded-xl border border-fd-border bg-fd-card overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="border-b border-fd-border text-fd-muted-foreground">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Workload</th>
                  <th className="py-2.5 px-4 font-medium text-right text-orange-500">Zev</th>
                  <th className="py-2.5 px-4 font-medium text-right">Rust</th>
                  <th className="py-2.5 px-4 font-medium text-right">Zig</th>
                  <th className="py-2.5 px-4 font-medium text-right">C (clang)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fd-border">
                {BENCHMARKS.map((row) => (
                  <tr key={row.name}>
                    <td className="py-2.5 px-4 font-medium">{row.name}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-orange-500">
                      {row.zev}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-fd-muted-foreground">
                      {row.rust}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-fd-muted-foreground">
                      {row.zig}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-fd-muted-foreground">
                      {row.c}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Quick Start Footer */}
        <section className="rounded-xl border border-fd-border bg-fd-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="font-semibold text-xl tracking-tight">Start in 30 Seconds</h2>
            <p className="text-xs sm:text-sm text-fd-muted-foreground">
              Unified <code>zev</code> CLI with formatter, test runner, benchmarks, LSP, and{' '}
              <code>zev.mod</code> package management.
            </p>
            <pre className="text-xs font-mono text-fd-foreground pt-1">
              <code>zev new hello_zev &amp;&amp; cd hello_zev &amp;&amp; zev run</code>
            </pre>
          </div>
          <Link
            to="/docs/$"
            params={{ _splat: 'tooling' }}
            className="shrink-0 px-5 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-medium text-sm transition-colors"
          >
            CLI &amp; Editor Setup
          </Link>
        </section>
      </main>
    </HomeLayout>
  );
}
