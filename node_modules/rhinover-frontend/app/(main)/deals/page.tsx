import Deals from '@/containers/deals/deals';
import { Suspense } from 'react';

export default function Page() {
  return <Suspense fallback={<div>Loading...</div>}><Deals /></Suspense>;
}
