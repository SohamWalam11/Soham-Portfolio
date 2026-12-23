import type { MDXComponents } from "mdx/types";

// Styles for elements written in .mdx posts.
const components: MDXComponents = {
  h2: (props) => <h2 className="mt-12 mb-3 text-[24px] leading-snug font-medium tracking-[-0.02em]" {...props} />,
  h3: (props) => <h3 className="mt-8 mb-2 text-lg font-medium" {...props} />,
  p: (props) => <p className="my-4 leading-relaxed text-muted-foreground" {...props} />,
  ul: (props) => <ul className="my-4 list-disc space-y-1.5 pl-5 text-muted-foreground" {...props} />,
  ol: (props) => <ol className="my-4 list-decimal space-y-1.5 pl-5 text-muted-foreground" {...props} />,
  a: (props) => <a className="font-medium text-foreground underline underline-offset-4" {...props} />,
  strong: (props) => <strong className="font-semibold text-foreground" {...props} />,
  code: (props) => <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]" {...props} />,
  pre: (props) => <pre className="my-6 overflow-x-auto rounded-2xl bg-neutral-950 p-4 font-mono text-[13px] text-neutral-100 [&_code]:bg-transparent [&_code]:p-0" {...props} />,
  blockquote: (props) => <blockquote className="my-6 border-l-2 border-foreground pl-4 text-foreground" {...props} />,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
