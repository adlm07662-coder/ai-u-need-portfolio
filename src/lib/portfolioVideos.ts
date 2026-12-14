import type { VideoAspect } from '../components/YouTubeVideo';

export const featuredVideo = { id: '8f1bfPaBVAQ', aspect: 'horizontal' as const };

export const portfolioVideos: Array<{ id: string; aspect: VideoAspect }> = [
  { id: featuredVideo.id, aspect: featuredVideo.aspect },
  { id: 'uZOHfqnk64Q', aspect: 'vertical' },
  { id: '_-Cu0arnrbM', aspect: 'vertical' },
  { id: 'N-NJuiv-qgY', aspect: 'vertical' },
  { id: 'k9STs46dpq4', aspect: 'vertical' },
  { id: 'iwZeFjWUOtk', aspect: 'horizontal' },
];
