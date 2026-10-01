import { Suspense } from 'react';

import DealDetail from '@/containers/deals/detail/detail';

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DealDetail />
    </Suspense>
  );
}
