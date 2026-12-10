import { NextResponse } from 'next/server';

export function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set('fashion_user_token', '', {
    expires: new Date(0),
    maxAge: 0,
    path: '/',
  });
  return response;
}
