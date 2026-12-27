import React, { useEffect, useRef } from 'react';
import { createLiquidGlass, type LiquidGlassOptions } from '../lib/glass/liquid-glass';

type GlassElementProps = {
  children: React.ReactNode;
  className?: string;
  options?: LiquidGlassOptions;
  dark?: boolean;
  style?: React.CSSProperties;
};

// Always pass promote: false so nordify/css-liquid-glass never injects
// `main { will-change: transform }` (which turns <main> into a backdrop root
// and breaks live refraction for every glass element inside <main>).
function initGlass(el: HTMLElement, options?: LiquidGlassOptions) {
  return createLiquidGlass(el, {
    ...options,
    promote: false,
  });
}

type GlassDivProps = GlassElementProps &
  React.HTMLAttributes<HTMLDivElement>;

export function GlassSurface({
  children,
  className = '',
  options,
  dark = false,
  style,
  ...rest
}: GlassDivProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const glass = initGlass(el, options);
    const rafId = requestAnimationFrame(() => glass.update());
    return () => {
      cancelAnimationFrame(rafId);
      glass.destroy();
    };
    // Intentionally initialize once per host element
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      data-lg-dark={dark ? '' : undefined}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );
}

type GlassButtonProps = {
  children: React.ReactNode;
  className?: string;
  options?: LiquidGlassOptions;
  dark?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  function GlassButton(
    {
      children,
      className = '',
      options,
      dark = false,
      ...rest
    },
    forwardedRef
  ) {
    const ref = useRef<HTMLButtonElement>(null);

    const setRef = (node: HTMLButtonElement | null) => {
      (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
      if (typeof forwardedRef === 'function') forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };

    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const glass = initGlass(el, options);
      const rafId = requestAnimationFrame(() => glass.update());
      return () => {
        cancelAnimationFrame(rafId);
        glass.destroy();
      };
      // Intentionally initialize once per host element
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
      <button
        ref={setRef}
        className={className}
        data-lg-dark={dark ? '' : undefined}
        {...rest}
      >
        {children}
      </button>
    );
  }
);

type GlassAnchorProps = {
  children: React.ReactNode;
  className?: string;
  options?: LiquidGlassOptions;
  dark?: boolean;
} & React.AnchorHTMLAttributes<HTMLAnchorElement>;

export function GlassLink({
  children,
  className = '',
  options,
  dark = false,
  ...rest
}: GlassAnchorProps) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const glass = initGlass(el, options);
    const rafId = requestAnimationFrame(() => glass.update());
    return () => {
      cancelAnimationFrame(rafId);
      glass.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <a
      ref={ref}
      className={className}
      data-lg-dark={dark ? '' : undefined}
      {...rest}
    >
      {children}
    </a>
  );
}
