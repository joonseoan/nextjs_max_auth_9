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