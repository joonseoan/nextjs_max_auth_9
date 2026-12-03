'use server';

import { createAuthSession } from "@/lib/auth";
import { UserDataProps } from "@/lib/db";
import { hashUserPassword } from "@/lib/hash";
import { createUser } from "@/lib/user";
import { redirect } from "next/navigation";

export type ErrorProps = {
  email?: string;
  password?: string;
}

export type SignupErrorProps = {
  errors?: ErrorProps
}

export async function signup(prevState: SignupErrorProps, formData: FormData): Promise<SignupErrorProps> {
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
