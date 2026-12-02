'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { signup } from '@/actions/signup';
import { SignupErrorProps } from '../actions/signup';
import { ErrorProps } from 'next/error';

const initialState: SignupErrorProps = {};

export default function AuthForm() {
  const [actionState, action] = useActionState(signup, initialState);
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
          Create Account
        </button>
      </p>
      <p>
        <Link href="/">Login with existing account.</Link>
      </p>
    </form>
  );
}
