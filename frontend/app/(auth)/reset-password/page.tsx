import { Suspense } from 'react';

import ResetPassword from '@/containers/auth/reset-password/reset-password';

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResetPassword />
    </Suspense>
  );
}
