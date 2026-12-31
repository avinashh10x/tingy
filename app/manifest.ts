import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Tingy - Smart Image Compressor',
    short_name: 'Tingy',
    description: 'Make JPG, PNG, WebP and AVIF images smaller. Free, with no account.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f2f4f7',
    theme_color: '#f2f4f7',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
