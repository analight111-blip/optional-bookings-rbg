import { NextResponse } from 'next/server';
const db = require('@/lib/db');

export async function POST(request) {
  try {
    const body = await request.json();
    const { optionalId, tourLeaderName, paxCount } = body;

    if (!optionalId || !tourLeaderName || paxCount === undefined) {
      return NextResponse.json(
        { error: 'Optional ID, tour leader name, and pax count are required' },
        { status: 400 }
      );
    }

    // Check if deadline has passed
    const optional = db.prepare('SELECT * FROM optionals WHERE id = ?').get(optionalId);
    if (!optional) {
      return NextResponse.json({ error: 'Optional not found' }, { status: 404 });
    }

    const now = new Date();
    const deadline = new Date(optional.deadline_datetime);

    if (now > deadline) {
      return NextResponse.json(
        { error: 'Deadline has passed. Less than 48 hours before event, no modifications can be made.' },
        { status: 400 }
      );
    }

    // Insert or update submission
    const existingSubmission = db.prepare('SELECT * FROM submissions WHERE optional_id = ?').get(optionalId);
    
    if (existingSubmission) {
      db.prepare(
        'UPDATE submissions SET tour_leader_name = ?, pax_count = ?, submitted_at = ? WHERE optional_id = ?'
      ).run(tourLeaderName, paxCount, new Date().toISOString(), optionalId);
    } else {
      db.prepare(
        'INSERT INTO submissions (optional_id, tour_leader_name, pax_count, submitted_at) VALUES (?, ?, ?, ?)'
      ).run(optionalId, tourLeaderName, paxCount, new Date().toISOString());
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error submitting:', error);
    return NextResponse.json({ error: 'Failed to submit' }, { status: 500 });
  }
}