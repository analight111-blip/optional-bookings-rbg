import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const token = request.cookies.get('auth_token')?.value;
    
    if (token) {
      return NextResponse.json({ authenticated: true });
    } else {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }
  } catch (error) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}