import { Suspense } from "react";

import ForgotPassword from '@/containers/auth/forgot-password/forgot-password';

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ForgotPassword />
    </Suspense>
  );
}
