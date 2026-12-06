'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { auth } from '@/actions/auth';
import { AuthErrorProps } from '../actions/auth';
import { ErrorProps } from 'next/error';

export interface AutoFormProps {
  mode: string;
}

const initialState: AuthErrorProps = {};

export default function AuthForm({ mode }: AutoFormProps) {
  const [actionState, action] = useActionState(auth.bind(null, mode), initialState);
  const errorkeys = Object.keys(actionState.errors || {});

  return (
    <form id="auth-form" action={action}>
      <div>
        <img src="/images/auth-icon.jpg" alt="A lock icon" />
      </div>
      <p>
        <label htmlFor="email">Email</label>
        <input type="email" name="email" id="email" />
      </p>
      <p>
        <label htmlFor="password">Password</label>
        <input type="password" name="password" id="password" />
      </p>
      {actionState.errors && errorkeys.length && <ul id="form-errors">
        {errorkeys.map((errorKey) => <li key={errorKey}>
          {(actionState.errors as ErrorProps)[errorKey as keyof ErrorProps]}
        </li>)}
      </ul>
      }
      <p>
        <button type="submit">
          {mode === 'login' ? 'Login' : 'Create Account'}
        </button>
      </p>
      <p>
        {mode === 'signup' && <Link href="/?mode=login">Login with existing account.</Link>}
        {mode === 'login' && <Link href="/?mode=signup">Create an account.</Link>}        
      </p>
    </form>
  );
}
