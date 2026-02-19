import { NextResponse } from 'next/server';
import crypto from 'crypto';

// ADMIN: Change this to your desired 4-digit PIN
const AUTHORIZED_PIN = process.env.ACCESS_PIN || '1234';

export async function POST(request) {
  try {
    const { pin } = await request.json();

    if (!pin || pin.length !== 4) {
      return NextResponse.json(
        { error: 'Invalid PIN format' },
        { status: 400 }
      );
    }

    if (pin === AUTHORIZED_PIN) {
      // Generate a simple token (you can make this more secure if needed)
      const token = crypto.randomBytes(32).toString('hex');
      
      return NextResponse.json(
        { success: true, token },
        { 
          status: 200,
          headers: {
            'Set-Cookie': `auth_token=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=86400`
          }
        }
      );
    } else {
      return NextResponse.json(
        { error: 'Incorrect PIN. Please try again.' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}