import { redirect } from 'next/navigation';
import Login from '@/components/screens/Auth/Login';
import { getServerAuthContext, sanitizeRedirectPath } from '@/lib/serverAuth';

export const metadata = {
  title: 'Sign in — ClipAndPost',
  description: 'Sign in to manage your ClipAndPost projects and Instagram publishing.',
};

export const dynamic = 'force-dynamic';

export default async function LoginPage({ searchParams }) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const nextPath = sanitizeRedirectPath(resolvedSearchParams?.next, '/app/dashboard');

  const { user } = await getServerAuthContext();
  if (user) {
    redirect(nextPath);
  }

  const errorParam = resolvedSearchParams?.error;
  const initialError =
    errorParam === 'auth_callback_failed'
      ? 'Sign-in verification failed. Please sign in again.'
      : errorParam === 'missing_auth_code'
      ? 'Missing authorization code from sign-in callback.'
      : null;

  return <Login nextPath={nextPath} initialError={initialError} />;
}
