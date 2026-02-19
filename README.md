# Optional Bookings App

A minimal Next.js application for tour leaders to submit passenger counts (PAX) for optional activities with deadline validation.

## Tech Stack

- **Frontend:** Next.js 14 (App Router)
- **Backend:** Next.js API Routes
- **Database:** SQLite with better-sqlite3
- **UI:** Shadcn/UI components with Tailwind CSS

## Features

- 41 tour groups (OAT 01 to OAT 41)
- 2 optional activities per group:
  - **CASA CEAUSESCU** - Events at 15:30
  - **VULCAN** - Events at 16:00
- Automatic deadline calculation (48 hours before event)
- Submission blocking when deadline passes
- Update existing submissions before deadline
- Clean, intuitive UI with real-time validation

## File Structure

```
/app
├── app/
│   ├── api/
│   │   ├── groups/route.js          # GET all groups
│   │   ├── optionals/route.js       # GET optionals by group
│   │   └── submissions/route.js     # POST/UPDATE submissions
│   ├── page.js                      # Main UI
│   └── layout.js                    # App layout
├── lib/
│   └── db.js                        # SQLite database setup & seeding
├── data/
│   └── app.db                       # SQLite database file
└── package.json                     # Dependencies
```

## Database Schema

### Tables

**groups**
- `id` INTEGER PRIMARY KEY
- `name` TEXT (e.g., "OAT 01")

**optionals**
- `id` INTEGER PRIMARY KEY
- `group_id` INTEGER (foreign key)
- `name` TEXT (CASA CEAUSESCU or VULCAN)
- `event_datetime` TEXT (ISO format)
- `deadline_datetime` TEXT (48 hours before event)
- `min_pax` INTEGER

**submissions**
- `id` INTEGER PRIMARY KEY
- `optional_id` INTEGER (foreign key, unique)
- `tour_leader_name` TEXT
- `pax_count` INTEGER
- `submitted_at` TEXT (ISO format)

## API Endpoints

### GET /api/groups
Returns all 41 groups.

**Response:**
```json
{
  "groups": [
    { "id": 1, "name": "OAT 01" },
    { "id": 2, "name": "OAT 02" },
    ...
  ]
}
```

### GET /api/optionals?groupId={id}
Returns 2 optionals for the specified group with submission data.

**Response:**
```json
{
  "optionals": [
    {
      "id": 1,
      "group_id": 1,
      "name": "CASA CEAUSESCU",
      "event_datetime": "2026-03-28T15:30:00",
      "deadline_datetime": "2026-03-26T15:30:00.000Z",
      "min_pax": 0,
      "tour_leader_name": "John Doe",
      "pax_count": 25,
      "submitted_at": "2026-03-20T10:00:00.000Z"
    },
    ...
  ]
}
```

### POST /api/submissions
Submit or update PAX count for an optional.

**Request:**
```json
{
  "optionalId": 1,
  "tourLeaderName": "John Doe",
  "paxCount": 25
}
```

**Response:**
```json
{ "success": true }
```

**Error (deadline passed):**
```json
{
  "error": "Deadline has passed. Less than 48 hours before event, no modifications can be made."
}
```

## Installation & Setup

### Install Dependencies
```bash
yarn install
```

### Run Development Server
```bash
yarn dev
```

The app will be available at `http://localhost:3000`

## Usage

1. **Enter Tour Leader Name** - Required for all submissions
2. **Select Group** - Choose from OAT 01 to OAT 41
3. **View Optionals** - See CASA CEAUSESCU and VULCAN with event dates and deadlines
4. **Enter PAX Counts** - Input passenger numbers for each optional
5. **Submit** - Save bookings (only available before deadline)

### Deadline Validation

- If current time is more than 48 hours before the event: ✅ Submissions allowed
- If current time is less than 48 hours before the event: ❌ Submissions blocked with red warning message

## Event Dates

### CASA CEAUSESCU (15:30)
Groups OAT 01-41 have events from March 28, 2026 to November 28, 2026.

### VULCAN (16:00)
Groups OAT 01-41 have events from April 3, 2026 to December 4, 2026.

Each group has unique event dates with automatically calculated deadlines.

## Testing

Backend APIs have been tested for:
- ✅ Groups retrieval (41 groups)
- ✅ Optionals retrieval with deadline calculations
- ✅ Submission creation and updates
- ✅ Deadline validation
- ✅ Database persistence

## Package Dependencies

Key packages used:
- `better-sqlite3` - SQLite database driver
- `next` - Next.js framework
- `react` - UI library
- `@radix-ui/*` - Shadcn UI components
- `tailwindcss` - Styling

## Notes

- Database is automatically seeded on first run
- Submissions can be updated multiple times before deadline
- Each optional can have only one submission per group
- Deadline is strictly enforced (no modifications within 48 hours of event)
