import type { Metadata } from 'next';
import { getMetadata } from '@/utils/metadata';
import OccasionContent from './OccasionContent';

export const metadata: Metadata = getMetadata('ko', 'occasion');

export default function OccasionPage() {
  return <OccasionContent />;
}
