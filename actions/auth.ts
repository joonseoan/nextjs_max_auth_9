'use server';

import { createAuthSession, destroySession } from "@/lib/auth";
import { UserDataProps } from "@/lib/db";
import { hashUserPassword, verifyPassword } from "@/lib/hash";
import { createUser, getUserByEmail } from "@/lib/user";
import { redirect } from "next/navigation";

export type ErrorProps = {
  email?: string;
  password?: string;
}

export type AuthErrorProps = {
  errors?: ErrorProps
}

export async function signup(prevState: AuthErrorProps, formData: FormData): Promise<AuthErrorProps> {
  const email = formData.get('email')?.toString() || '';
  const password = formData.get('password')?.toString() || '';

  const errors: ErrorProps  = {};

  if (!email.includes('@')) {
    errors.email = 'Invalid email';
  }

  if (password.trim().length < 8) {
    errors.password = 'Invalid password';
  }

  if (Object.keys(errors).length) {
    return {
      errors,
    }
  }

  try {
    //  `createUser return userId` 
    const userId = createUser(email, hashUserPassword(password)) as number;
    await createAuthSession(userId);
    redirect('/training');
  } catch (err) {
    // Duplicated email check - fails.
    const nodeError = err as NodeJS.ErrnoException;
    if (nodeError.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return {
        errors: {
          email: 'It seems like an account for the chosen email already exists.'
        }
      }
    }

    throw err;
  }

  // redirect('/training');

  // return {};
}

export async function login(prevState: AuthErrorProps, formData: FormData) {
  const email = formData.get('email')?.toString() || '';
  const password = formData.get('password')?.toString() || '';  
  const existingUser = getUserByEmail(email) as UserDataProps;

  if(!existingUser) {
    return {
      errors: {
        email: 'Could not authenticate user, please check your credentials;',
      }
    }
  }

  const isValidPassword = verifyPassword(existingUser.password, password);

  if (!isValidPassword) {
    return {
      errors: {
        password: 'Could not authenticate user, please check your credentials;',
      }
    }
  }

  await createAuthSession(existingUser.id);
  redirect('/training');
}

export async function auth(mode: string, prevState: AuthErrorProps, formData: FormData) {
  if (mode === 'login') {
    return login(prevState, formData);
  }

  return signup(prevState, formData)
  
}

export async function logout() {
  await destroySession();
  redirect('/');
}