import { Suspense } from 'react';

import ContactDetail from '@/containers/contacts/detail/detail';

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ContactDetail />
    </Suspense>
  );
}
