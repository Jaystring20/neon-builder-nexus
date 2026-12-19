import { useEffect, useRef, useState } from "react";

/**
 * A card frame showing the top of a full-page capture, which scrolls the whole
 * site past on hover — the work demonstrating itself instead of sitting still.
 *
 * The travel distance is measured from the loaded image rather than expressed
 * as a percentage, because the captures are not a uniform height: most are
 * 900x2000, but a short site like Ecopath is 900x1419. One hardcoded
 * percentage would overshoot the short ones into empty space and stop short
 * on the tall ones.
 *
 * Only `transform` is animated, so the scroll runs on the compositor. The
 * duration scales with distance to keep the reading speed constant — a tall
 * site takes longer to travel than a short one instead of whipping past at
 * the same rate.
 */
export const PagePreview = ({ src, title }: { src: string; title: string }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [travel, setTravel] = useState(0);

  const measure = () => {
    const img = imgRef.current;
    if (!img || !img.naturalWidth) return;
    const frame = img.parentElement;
    if (!frame) return;
    const rendered = (img.naturalHeight / img.naturalWidth) * frame.clientWidth;
    setTravel(Math.max(0, Math.round(rendered - frame.clientHeight)));
  };

  useEffect(() => {
    if (imgRef.current?.complete) measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // ~420px of page per second reads as a deliberate scroll rather than a
  // slideshow, floored so a short capture still gets a perceptible move.
  const durationMs = Math.max(1800, Math.round((travel / 420) * 1000));

  return (
    <img
      ref={imgRef}
      src={src}
      alt={`${title}, full page`}
      loading="lazy"
      decoding="async"
      onLoad={measure}
      style={{
        transitionDuration: `${durationMs}ms`,
        ["--travel" as string]: `-${travel}px`,
      }}
      className="absolute inset-x-0 top-0 w-full ease-linear [transition-property:transform] group-hover:[transform:translateY(var(--travel))] motion-reduce:!transition-none motion-reduce:group-hover:[transform:none]"
    />
  );
};

export default PagePreview;
