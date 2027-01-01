import type { Metadata } from 'next';
import { getMetadata } from '@/utils/metadata';
import GuideContent from './GuideContent';

export const metadata: Metadata = getMetadata('ko', 'guide');

export default function GuidePage() {
  return <GuideContent />;
}
