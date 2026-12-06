import { Lucia } from "lucia";
import { BetterSqlite3Adapter } from "@lucia-auth/adapter-sqlite";
import db from './db';
import { cookies } from "next/headers";

const adapter = new BetterSqlite3Adapter(db, {
  // adding table information from `db`
  user: 'users',
  session: 'sessions',
});

const lucia = new Lucia(adapter, {
  sessionCookie: {
    expires: false,
    attributes: {
      // works only for http environment which means in production.
      secure: process.env.NODE_ENV === 'production',
    },
  },
});

export async function createAuthSession(userId: number) {
  const session = await lucia.createSession(userId.toString(), {/**
      We can set `attribute` and `option` here.
     */});
  const sessionCookie = lucia.createSessionCookie(session.id);

  (await cookies()).set(
    sessionCookie.name,
    sessionCookie.value,
    sessionCookie.attributes,
  );
}

export async function verifyAuth() {
  const unVerified = {
    user: null,
    session: null,
  };

  const sessionCookie = (await cookies()).get(lucia.sessionCookieName);

  if (!sessionCookie) {
    return unVerified;
  }

  const sessionId = sessionCookie.value;

  if (!sessionId) {
    return unVerified;
  }

  const result = await lucia.validateSession(sessionId);

  try {
    // if it is  valid session
    // and the existing session should be prolonged.
    if (result.session && result.session?.fresh) {
      const sessionCookie = lucia.createSessionCookie(result.session.id);

      // recreate the cookie.
      (await cookies()).set(
        sessionCookie.name,
        sessionCookie.value,
        sessionCookie.attributes,
      );
    }

    // if it has invalid session,
    // clear the old session cookie that was sent along
    // because it is clearly not a cookie for a valid session
    if (!result.session) {
      const sessionCookie = lucia.createBlankSessionCookie();
      (await cookies()).set(
        sessionCookie.name,
        sessionCookie.value,
        sessionCookie.attributes,
      );
    }
  } catch (_) {
    // do nothing.
  }


  return result;
}

export async function destroySession() {
  const { session } = await verifyAuth();

  if (!session) {
    return {
      error: 'Unauthorized!'
    }
  }

  await lucia.invalidateSession(session.id);

  // set up blank!
  const sessionCookie = lucia.createBlankSessionCookie();
  (await cookies()).set(
    sessionCookie.name,
    sessionCookie.value,
    sessionCookie.attributes,
  )
}