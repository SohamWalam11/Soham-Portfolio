import { siClaude, siDocker, siFastapi, siHuggingface, siNextdotjs, siNpm, siOpenvsx, siPypi, siPython, siRos, siRust, siWebassembly, type SimpleIcon } from "simple-icons";

/**
 * Genuine brand marks: simple-icons paths in each brand's own colour, or the official image file
 * for marks simple-icons doesn't carry (crates.io's Cargo box). Black marks flip to white in dark mode.
 */
export type Brand = { name: string; icon?: SimpleIcon; image?: string };

export const BRANDS = {
  rust: { name: "Rust", icon: siRust },
  ros: { name: "ROS 2", icon: siRos },
  crates: { name: "crates.io", image: "/logos/cargo.png" },
  pypi: { name: "PyPI", icon: siPypi },
  npm: { name: "npm", icon: siNpm },
  openvsx: { name: "Open VSX", icon: siOpenvsx },
  huggingface: { name: "Hugging Face", image: "/logos/huggingface.svg" },
  python: { name: "Python", icon: siPython },
  fastapi: { name: "FastAPI", icon: siFastapi },
  nextjs: { name: "Next.js", icon: siNextdotjs },
  claude: { name: "Claude Code", icon: siClaude },
  docker: { name: "Docker", icon: siDocker },
  wasm: { name: "WebAssembly", icon: siWebassembly },
  hf: { name: "Hugging Face", icon: siHuggingface },
} satisfies Record<string, Brand>;

export function BrandMark({ brand, className = "" }: { brand: Brand; className?: string }) {
  if (brand.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={brand.image} alt="" className={`object-contain ${className}`} draggable={false} />;
  }
  const icon = brand.icon!;
  // Near-black marks (Rust, Next.js) follow the text colour so they stay visible in dark mode.
  const dark = [0, 2, 4].every((i) => parseInt(icon.hex.slice(i, i + 2), 16) < 0x30);
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${dark ? "fill-current" : ""} ${className}`} style={dark ? undefined : { fill: `#${icon.hex}` }}>
      <path d={icon.path} />
    </svg>
  );
}
