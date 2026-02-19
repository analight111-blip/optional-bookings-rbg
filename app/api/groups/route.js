import { NextResponse } from 'next/server';
const db = require('@/lib/db');

export async function GET() {
  try {
    const groups = db.prepare('SELECT * FROM groups ORDER BY name').all();
    return NextResponse.json({ groups });
  } catch (error) {
    console.error('Error fetching groups:', error);
    return NextResponse.json({ error: 'Failed to fetch groups' }, { status: 500 });
  }
}