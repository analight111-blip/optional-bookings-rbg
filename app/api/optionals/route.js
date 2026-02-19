import { NextResponse } from 'next/server';
const db = require('@/lib/db');

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const groupId = searchParams.get('groupId');

    if (!groupId) {
      return NextResponse.json({ error: 'Group ID is required' }, { status: 400 });
    }

    const optionals = db.prepare(`
      SELECT 
        o.*,
        s.tour_leader_name,
        s.pax_count,
        s.submitted_at
      FROM optionals o
      LEFT JOIN submissions s ON o.id = s.optional_id
      WHERE o.group_id = ?
      ORDER BY o.name
    `).all(groupId);

    return NextResponse.json({ optionals });
  } catch (error) {
    console.error('Error fetching optionals:', error);
    return NextResponse.json({ error: 'Failed to fetch optionals' }, { status: 500 });
  }
}