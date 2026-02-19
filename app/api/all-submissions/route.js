import { NextResponse } from 'next/server';
const db = require('@/lib/db');

export async function GET() {
  try {
    const submissions = db.prepare(`
      SELECT 
        s.*,
        g.name as group_name,
        o.name as optional_name,
        o.event_datetime
      FROM submissions s
      JOIN optionals o ON s.optional_id = o.id
      JOIN groups g ON o.group_id = g.id
      ORDER BY s.submitted_at DESC
    `).all();

    return NextResponse.json({ submissions });
  } catch (error) {
    console.error('Error fetching all submissions:', error);
    return NextResponse.json({ error: 'Failed to fetch submissions' }, { status: 500 });
  }
}