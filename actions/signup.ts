import { UserDataProps } from "@/lib/db";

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

  return {};
}
