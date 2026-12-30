const paths = {
  email: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 6.5l8 6a1.7 1.7 0 0 0 2 0l8-6',
  lock: 'M6.5 10h11a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2Zm1 0V7a4.5 4.5 0 1 1 9 0v3M12 14.6v2.2',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  eyeOff: 'M3 3l18 18M9.5 5.4A10 10 0 0 1 12 5c6.5 0 10 7 10 7s-.9 1.9-2.8 3.7M6.3 6.8C3.4 8.8 2 12 2 12s3.5 7 10 7a10 10 0 0 0 5.5-1.7M9.9 9.9a3 3 0 0 0 4.2 4.2',
  arrow: 'M3.5 12h17m-7-7 7 7-7 7',
  external: 'M5 19 19 5M6 5h13v13',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c5.5 5.5 5.5 14.5 0 20-5.5-5.5-5.5-14.5 0-20Z',
  chevron: 'm6 9 6 6 6-6',
  logout: 'M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M10 12h11m-5-5 5 5-5 5',
}

export default function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
