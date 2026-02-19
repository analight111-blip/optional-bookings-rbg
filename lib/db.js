const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'data', 'app.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
function initDb() {
  // Create groups table
  db.exec(`
    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      rbg_code TEXT NOT NULL
    )
  `);

  // Create optionals table
  db.exec(`
    CREATE TABLE IF NOT EXISTS optionals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      event_datetime TEXT NOT NULL,
      deadline_datetime TEXT NOT NULL,
      min_pax INTEGER DEFAULT 0,
      FOREIGN KEY (group_id) REFERENCES groups(id)
    )
  `);

  // Create submissions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      optional_id INTEGER NOT NULL,
      tour_leader_name TEXT NOT NULL,
      pax_count INTEGER NOT NULL,
      submitted_at TEXT NOT NULL,
      FOREIGN KEY (optional_id) REFERENCES optionals(id),
      UNIQUE(optional_id)
    )
  `);

  // Seed groups if empty
  const groupCount = db.prepare('SELECT COUNT(*) as count FROM groups').get();
  if (groupCount.count === 0) {
    const rbgCodes = [
      'RBG 03/20', 'RBG 03/27', 'RBG 04/03', 'RBG 04/09', 'RBG 04/10', 'RBG 04/15', 'RBG 04/17',
      'RBG 04/23', 'RBG 04/24', 'RBG 05/08', 'RBG 05/15', 'RBG 05/22', 'RBG 05/29',
      'RBG 06/05', 'RBG 06/12', 'RBG 06/26',
      'RBG 07/10', 'RBG 07/24',
      'RBG 08/07', 'RBG 08/14', 'RBG 08/21', 'RBG 08/28',
      'RBG 09/03', 'RBG 09/04', 'RBG 09/09', 'RBG 09/11', 'RBG 09/16', 'RBG 09/18', 'RBG 09/23', 'RBG 09/24', 'RBG 09/25',
      'RBG 10/02', 'RBG 10/08', 'RBG 10/09', 'RBG 10/14', 'RBG 10/16', 'RBG 10/21', 'RBG 10/23', 'RBG 10/29', 'RBG 10/30',
      'RBG 11/20'
    ];
    
    const insertGroup = db.prepare('INSERT INTO groups (name, rbg_code) VALUES (?, ?)');
    for (let i = 1; i <= 41; i++) {
      const groupName = `OAT ${String(i).padStart(2, '0')}`;
      insertGroup.run(groupName, rbgCodes[i - 1]);
    }

    // Seed optionals with event dates and deadlines
    const casaDates = [
      '2026-03-28', '2026-04-04', '2026-04-11', '2026-04-17', '2026-04-18', '2026-04-23', '2026-04-25',
      '2026-05-01', '2026-05-02', '2026-05-16', '2026-05-23', '2026-05-30',
      '2026-06-06', '2026-06-13', '2026-06-20',
      '2026-07-04', '2026-07-18',
      '2026-08-01', '2026-08-15', '2026-08-22', '2026-08-29',
      '2026-09-05', '2026-09-11', '2026-09-12', '2026-09-17', '2026-09-19', '2026-09-24', '2026-09-26',
      '2026-10-01', '2026-10-02', '2026-10-03', '2026-10-10', '2026-10-16', '2026-10-17', '2026-10-22', '2026-10-24', '2026-10-29', '2026-10-31',
      '2026-11-06', '2026-11-07', '2026-11-28'
    ];

    const vulcanDates = [
      '2026-04-03', '2026-04-10', '2026-04-17', '2026-04-23', '2026-04-24', '2026-04-29',
      '2026-05-01', '2026-05-07', '2026-05-08', '2026-05-22', '2026-05-29',
      '2026-06-05', '2026-06-12', '2026-06-19', '2026-06-26',
      '2026-07-10', '2026-07-24',
      '2026-08-07', '2026-08-21', '2026-08-28',
      '2026-09-04', '2026-09-11', '2026-09-17', '2026-09-18', '2026-09-23', '2026-09-25', '2026-09-30',
      '2026-10-02', '2026-10-07', '2026-10-08', '2026-10-09', '2026-10-16', '2026-10-22', '2026-10-23', '2026-10-28', '2026-10-30',
      '2026-11-04', '2026-11-06', '2026-11-12', '2026-11-13',
      '2026-12-04'
    ];

    const insertOptional = db.prepare(
      'INSERT INTO optionals (group_id, name, event_datetime, deadline_datetime, min_pax) VALUES (?, ?, ?, ?, ?)'
    );

    for (let i = 1; i <= 41; i++) {
      // CASA CEAUSESCU
      const casaEventDate = `${casaDates[i - 1]}T15:30:00`;
      const casaDeadlineDate = new Date(casaEventDate);
      casaDeadlineDate.setDate(casaDeadlineDate.getDate() - 2); // 48 hours = 2 days
      const casaDeadline = casaDeadlineDate.toISOString().slice(0, 16).replace('T', ' ');
      
      insertOptional.run(
        i,
        'CASA CEAUSESCU',
        casaEventDate,
        casaDeadline,
        5
      );

      // VULCAN
      const vulcanEventDate = `${vulcanDates[i - 1]}T16:00:00`;
      const vulcanDeadlineDate = new Date(vulcanEventDate);
      vulcanDeadlineDate.setDate(vulcanDeadlineDate.getDate() - 2); // 48 hours = 2 days
      const vulcanDeadline = vulcanDeadlineDate.toISOString().slice(0, 16).replace('T', ' ');
      
      insertOptional.run(
        i,
        'VULCAN',
        vulcanEventDate,
        vulcanDeadline,
        5
      );
    }
  }
}

initDb();

module.exports = db;