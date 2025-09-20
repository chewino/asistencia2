import type { SVGProps } from 'react';

export function CobaemLogo(props: { width?: number; height?: number, className?: string }) {
  return (
    <div
      className="flex items-center justify-center font-bold text-2xl"
      style={{
        width: props.width,
        height: props.height,
      }}
    >
      <span className="text-primary">COBAEM</span>
    </div>
  );
}
