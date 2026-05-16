# CabsOnline — Part 2 React Application

CabsOnline is a modern taxi booking web application built with React + Vite as Part 2 of a Web Development Assignment. It refactors and extends a PHP/MySQL taxi system into a fully client-side React app.

---

## 1. Public URL of the Deployed Application

> Deploy via Replit and paste your `.replit.app` URL here after publishing.

---

## 2. Technology Stack Used

| Layer | Technology |
|-------|-----------|
| Framework | React 18 |
| Build Tool | Vite 7 |
| Language | TypeScript |
| Routing | Wouter |
| Forms | React Hook Form + Zod |
| UI Components | shadcn/ui (Radix UI primitives) |
| Styling | Tailwind CSS |
| Data Storage | Browser localStorage |
| Package Manager | pnpm |

---

## 3. How to Run and Build the Project Locally

### Prerequisites
- Node.js 18+
- pnpm (`npm install -g pnpm`)

### Run in Development

```bash
# Install dependencies
pnpm install

# Start the development server
pnpm --filter @workspace/cabs-online run dev
```

The app will be available at `http://localhost:<PORT>/`

### Build for Production

```bash
pnpm --filter @workspace/cabs-online run build
```

The production build will be output to `artifacts/cabs-online/dist/public/`.

---

## 4. Microservice API Endpoints Used

**No backend API was used in this Part 2 prototype.**

All data is stored and retrieved using the browser's `localStorage` API. This was a deliberate design decision for the prototype phase, allowing the app to run entirely client-side without any server infrastructure.

localStorage keys used:
- `cabsOnline_bookings` — stores the array of booking objects
- `cabsOnline_drivers` — stores the array of driver objects

---

## 5. Feature Descriptions

### Feature 1 — Modern Customer Booking Form (`/`)
Customers can submit a taxi booking by entering their name, phone, address details, pickup suburb, destination suburb, and a pickup date/time.

- Required field validation with user-friendly error messages
- Phone number must be 10–12 digits (numbers only)
- Pickup date/time must not be in the past
- Booking reference numbers are auto-generated in the format `BRN00001`, `BRN00002`, etc.
- Bookings are saved to localStorage with status `"unassigned"`
- A confirmation panel displays the reference number, pickup date, and time on success

### Feature 2 — Admin Booking Dashboard (`/admin`)
Administrators can view, search, and manage all bookings.

- When the search box is empty, only **urgent bookings** are shown — bookings that are `unassigned` and have a pickup within the next 2 hours
- Searching by reference number validates the format (`BRN` + 5 digits) before querying
- Admins can assign an available driver to any unassigned booking via a modal dialog
- Assigning a driver updates the booking status to `"assigned"` and sets the driver's status to `"Busy"`

### Feature 3 — Driver Directory (`/drivers`)
A searchable directory of all registered drivers.

- Shows driver ID, name, phone, car model, suburb, and availability status
- Filterable simultaneously by driver ID, name, suburb, and availability status (`Available` / `Busy`)

### Feature 4 — Customer Booking Status Tracker (`/track`)
Customers can track the current status of their booking.

- Enter a booking reference number to retrieve booking details
- If `unassigned`: displays "Your booking has been received and is waiting for driver assignment."
- If `assigned`: displays driver name, car model, and an estimated arrival time of 15 minutes

---

## 6. Testing Instructions

### Full End-to-End Test Flow

1. **Open the app** — sample drivers and bookings are pre-loaded automatically
2. **Book Taxi page** — fill in the form and submit to create a new booking
3. **Admin Dashboard page** — leave the search empty to see urgent bookings, or search by reference
4. **Assign a driver** — click "Assign Driver" on an unassigned booking, pick a driver
5. **Track Booking page** — enter the reference number to see the updated status and driver info

### Example Booking References (pre-seeded)
| Reference | Customer | Status |
|-----------|----------|--------|
| `BRN00001` | John Smith | Unassigned (urgent — pickup ~2 hrs from app init) |
| `BRN00002` | Emily Brown | Assigned to D001 |

### Sample Driver IDs (pre-seeded)
| Driver ID | Name | Suburb | Status |
|-----------|------|--------|--------|
| `D001` | James Carter | Sydney CBD | Available |
| `D002` | Maria Lopez | Parramatta | Available |
| `D003` | David Chen | Chatswood | Available |
| `D004` | Sarah Kim | Bondi | Busy |
| `D005` | Tom Williams | Newtown | Available |

### Validation to Test
- **Phone field**: try entering letters or fewer than 10 digits — should show an error
- **Pickup date/time**: try selecting a past date/time — should be rejected
- **Admin search**: try typing `BRN1` or `INVALID` — should show format error
- **Track booking**: try `BRN99999` — should show "No booking found"

---

## 7. Limitations / Known Issues

- **localStorage only**: Data is stored in the browser and is not shared between devices or users. Clearing browser data will reset all bookings and drivers.
- **No authentication**: The admin dashboard has no login — anyone with the URL can access it. This is intentional for the prototype.
- **No real-time updates**: If the same app is open in two browser tabs, changes in one tab won't automatically appear in the other without refreshing.
- **Estimated arrival**: The "15 minutes" arrival estimate on the tracking page is a static placeholder, not calculated from real driver location.
- **No pagination**: All bookings and drivers are shown in a single table. Large datasets could become unwieldy.
- **BRN00002 seeded as past booking**: The second sample booking has a past pickup date to demonstrate the "assigned" state — it will not appear in the urgent bookings list.

---

## 8. Reflection on AI-Supported Development Process

This project was developed with the assistance of an AI coding agent (Replit Agent).

**What the AI contributed:**
- Generated the initial project scaffold and configuration (Vite, TypeScript, Tailwind CSS, shadcn/ui)
- Wrote the majority of the component code across all four pages
- Set up routing, form validation logic (Zod schemas), and localStorage utilities
- Applied a consistent visual theme and responsive layout
- Suggested and implemented the data models for bookings and drivers

**What I reviewed and customised:**
- Verified the business logic matched the assignment requirements (reference number format, urgent booking criteria, driver assignment flow)
- Reviewed validation rules against the specification (phone number length, date/time constraints)
- Confirmed the localStorage data structure matches what the tracker and admin views expect

**Benefits of AI-assisted development:**
- Significantly faster initial build — scaffolding and boilerplate that would take hours was produced in minutes
- Consistent code style and component structure across all pages
- Automatic application of modern best practices (React Hook Form, Zod validation, TypeScript types)

**Limitations observed:**
- AI sometimes generates overly abstracted code that a student would need to simplify
- Human review is essential to ensure the logic exactly matches the specification
- The AI cannot test the running app — manual testing of each user flow was required to confirm correctness
