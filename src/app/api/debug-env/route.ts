import { NextResponse } from 'next/server';

export function GET() {
  // explicitly return relevant env vars so you can verify in browser
  return NextResponse.json({
    SPOTIFY_REDIRECT_URI: process.env.SPOTIFY_REDIRECT_URI,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  });
}
