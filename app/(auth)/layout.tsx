import { ReactNode } from 'react';
import '../globals.css';
import { logout } from '@/actions/auth';

export const metadata = {
  title: 'Next Auth',
  description: 'Next.js Authentication',
};

export default function AuthRootLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* 
        // [Reminder]
        Should not remove `html` and `body` tag for layout.tsx nested from root layout.
        Assuming it is not the nested and it is equivalent to the root layout.tsx,
        We can replace root layout.tsx with this layout.tsx. However,
        it is the nested page from the root.
        if we want 
      */}
      <header id="auth-header">
        <p>Welcome back!</p>
        <form action={logout}>
          <button>Logout</button>
        </form>
      </header>
      {children}
    </>
  );
}