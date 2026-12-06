import AuthForm from '@/components/auth-form';
import { SearchParams } from 'next/dist/server/request/search-params';
import { Suspense } from 'react';

/**
  `searchParams` can be added to any `page` and will contain an object
  that has one key for any query parameter
  that might have been set on the currently active URL.

  For instance, "/?mode=login"
  `mode` parameter is set to `login`, there will be `mode` property on `searchParams` here.
 */
async function AuthFormWithMode({ searchParams }: {searchParams: Promise<{ mode?: string }>}) {
  const reservedSearchParams = await searchParams;
  const formMode = reservedSearchParams?.mode || 'login';
  console.log('formMode: ', formMode)
  return <AuthForm mode={formMode} />;
}



export default async function Home({ searchParams }: { searchParams: Promise<{ mode?: string }>}) {
  return <Suspense>
    <AuthFormWithMode searchParams={ searchParams } />
  </Suspense>;
}


