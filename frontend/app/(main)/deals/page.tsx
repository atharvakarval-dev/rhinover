import { Suspense } from 'react';

import Deals from '@/containers/deals/deals';

export default function Page() {
  return <Suspense fallback={<div>Loading...</div>}><Deals /></Suspense>;
}
