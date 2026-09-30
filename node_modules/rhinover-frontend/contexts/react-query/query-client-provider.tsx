'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { FC, PropsWithChildren, useState } from 'react';

import { QueryClientConfig } from '@tanstack/react-query';

export const defaultQueryConfig: QueryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // Cache results for 1 minutes
      retry: false, // Retry 0 in case of failure
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false, // Retry 0 for mutations
    },
  },
};

type Props = PropsWithChildren;

const CustomQueryClientProvider: FC<Props> = ({ children }) => {
  const [queryClient] = useState(new QueryClient(defaultQueryConfig));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

export default CustomQueryClientProvider;
