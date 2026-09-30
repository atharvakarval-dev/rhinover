import CompanyDetail from '@/containers/companies/detail/detail';
import { Suspense } from 'react';

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CompanyDetail />
    </Suspense>
  );
}
