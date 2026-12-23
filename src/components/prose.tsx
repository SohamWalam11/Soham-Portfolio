// Styled elements for the long-form posts under src/app/(home)/writing.
// Posts are plain TSX (not MDX) so builds need no MDX loader.

type Props<T extends keyof React.JSX.IntrinsicElements> = React.ComponentProps<T>;

export const H2 = (props: Props<"h2">) => <h2 className="mt-12 mb-3 text-[24px] leading-snug font-medium tracking-[-0.02em]" {...props} />;
export const H3 = (props: Props<"h3">) => <h3 className="mt-8 mb-2 text-lg font-medium" {...props} />;
export const P = (props: Props<"p">) => <p className="my-4 leading-relaxed text-muted-foreground" {...props} />;
export const Ul = (props: Props<"ul">) => <ul className="my-4 list-disc space-y-1.5 pl-5 text-muted-foreground" {...props} />;
export const Ol = (props: Props<"ol">) => <ol className="my-4 list-decimal space-y-1.5 pl-5 text-muted-foreground" {...props} />;
export const A = (props: Props<"a">) => <a className="font-medium text-foreground underline underline-offset-4" {...props} />;
export const Strong = (props: Props<"strong">) => <strong className="font-semibold text-foreground" {...props} />;
export const Code = (props: Props<"code">) => <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]" {...props} />;

/** A blockquote holding one paragraph, as Markdown's `> text` renders. */
export const Quote = ({ children }: { children: React.ReactNode }) => (
  <blockquote className="my-6 border-l-2 border-foreground pl-4 text-foreground">
    <P>{children}</P>
  </blockquote>
);
