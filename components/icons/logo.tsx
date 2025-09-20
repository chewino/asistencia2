import type { SVGProps } from 'react';
import { CobaemLogo } from './cobaem-logo';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <CobaemLogo {...props} />
  );
}
