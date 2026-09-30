import ContactDetail from '@/containers/contacts/detail/detail';
import { Suspense } from 'react';

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ContactDetail />
    </Suspense>
  );
}
