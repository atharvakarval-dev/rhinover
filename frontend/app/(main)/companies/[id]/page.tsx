import { Suspense } from 'react';

import CompanyDetail from '@/containers/companies/detail/detail';

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CompanyDetail />
    </Suspense>
  );
}
