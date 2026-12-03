import { getTutorialTracks } from '@/lib/tutorials/content';
import { LearnDashboard } from '@/components/learn/LearnDashboard';

export default function LearnPage() {
  const tracks = getTutorialTracks();
  return <LearnDashboard tracks={tracks} />;
}
