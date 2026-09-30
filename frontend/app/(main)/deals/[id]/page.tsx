import DealDetail from '@/containers/deals/detail/detail';
import { Suspense } from 'react';

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DealDetail />
    </Suspense>
  );
}
