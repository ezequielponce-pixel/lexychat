import type { SVGProps } from 'react';

export const Icons = {
  logo: (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M18.2 12.2c-3.4 0-6.2 2.8-6.2 6.2 0 1.1.3 2.1.8 3.1" />
      <path d="M6.2 18.2c0-3.4 2.8-6.2 6.2-6.2 1.1 0 2.1.3 3.1.8" />
      <path d="M12.2 6.2c3.4 0 6.2-2.8 6.2-6.2L12.2 6.2z" />
      <path d="m5.9 18.4 6.3-6.3" />
      <path d="M18.4 5.9 12.1 12.2" />
      <path d="M12.2 12.2 6.2 6.2" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(45 12 12)" />
    </svg>
  ),
  techhouse: (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
        <polyline points="9 22 9 12 15 12 15 22"></polyline>
    </svg>
  )
};
