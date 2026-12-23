import { Reveal } from "@/components/home/reveal";

/** Numbered `.word` span; the reveal delays it by `--i × --step`. */
function W({ i, children }: { i: number; children: React.ReactNode }) {
  return (
    <span className="word" style={{ "--i": i } as React.CSSProperties}>
      {children}
    </span>
  );
}

/**
 * Splits text into `.word` spans (elements count as one word), numbered from `start`.
 * A chunk starting with punctuation (", previously") sticks to the word before it.
 */
export function typed(parts: (string | React.ReactElement)[], start = 0) {
  let i = start;
  const out: React.ReactNode[] = [];
  parts.forEach((part, k) => {
    if (typeof part !== "string") {
      out.push(" ", <W key={k} i={i++}>{part}</W>);
      return;
    }
    const glued = /^[.,;:]/.test(part);
    part
      .split(" ")
      .filter(Boolean)
      .forEach((w, j) => {
        if (out.length && !(glued && j === 0)) out.push(" ");
        out.push(<W key={`${k}-${j}`} i={i++}>{w}</W>);
      });
  });
  return out;
}

/** Splits text into one `.word` span per letter (words kept unbreakable), then a blinking caret. */
function letters(text: string) {
  let i = 0;
  const out: React.ReactNode[] = [];
  text.split(" ").forEach((word, j) => {
    if (j) out.push(" ");
    out.push(
      <span key={j} className="whitespace-nowrap">
        {[...word].map((c, k) => (
          <W key={k} i={i++}>
            {c}
          </W>
        ))}
      </span>,
    );
  });
  out.push(<span key="caret" aria-hidden="true" className="type-caret" style={{ "--i": i } as React.CSSProperties} />);
  return out;
}

/**
 * Text that types itself in when scrolled into view: letter by letter (`letters`, with a caret)
 * or word by word. `step` is the delay between pieces.
 */
export function TypeText({
  text,
  as: Tag = "p",
  letters: byLetter = false,
  step = byLetter ? 45 : 22,
  className = "",
  id,
}: {
  text: string;
  as?: "p" | "h1" | "h2" | "h3" | "span" | "li";
  letters?: boolean;
  step?: number;
  className?: string;
  id?: string;
}) {
  return (
    <Reveal step={step} as={Tag} className={className} id={id} label={byLetter ? text : undefined}>
      {byLetter ? letters(text) : typed([text])}
    </Reveal>
  );
}
