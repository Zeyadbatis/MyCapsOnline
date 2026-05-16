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
| PDF Generation | jsPDF |
| Data Storage | Browser localStorage |
| Package Manager | pnpm |

---

## 3. How to Run Locally

### Prerequisites

- **Node.js** v18 or higher — download from https://nodejs.org
- **pnpm** — install by running:
  ```
  npm install -g pnpm
  ```

### Steps

1. **Download the project** — click the three-dot menu in Replit and choose "Download as zip", then extract it.

2. **Open a terminal** in the extracted project folder (the root folder that contains `pnpm-workspace.yaml`).

3. **Install dependencies:**
   ```
   pnpm install
   ```

4. **Start the app:**
   ```
   pnpm --filter @workspace/cabs-online run dev
   ```

5. **Open your browser** and go to:
   ```
   http://localhost:5173
   ```

The app runs entirely in the browser using localStorage — no database or server setup is needed.

### To stop the app
Press `Ctrl + C` in the terminal.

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
- Customers can download a **PDF confirmation receipt** from the confirmation screen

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

1. Open the app at `http://localhost:5173` — sample drivers and bookings load automatically on first visit
2. **Book Taxi page** — fill in the form and submit; download the PDF receipt from the confirmation screen
3. **Admin Dashboard page** — leave the search empty to see urgent bookings, or type a reference number
4. **Assign a driver** — click "Assign Driver" on an unassigned booking, pick a driver from the modal
5. **Track Booking page** — enter the reference number to see the updated status and assigned driver details

### Example Booking References (pre-seeded on first load)

| Reference | Customer | Status |
|-----------|----------|--------|
| `BRN00001` | John Smith | Unassigned (pickup ~2 hrs from first app load — appears in urgent list) |
| `BRN00002` | Emily Brown | Assigned to driver D001 |

### Sample Driver IDs (pre-seeded on first load)

| Driver ID | Name | Suburb | Status |
|-----------|------|--------|--------|
| `D001` | James Carter | Sydney CBD | Available |
| `D002` | Maria Lopez | Parramatta | Available |
| `D003` | David Chen | Chatswood | Available |
| `D004` | Sarah Kim | Bondi | Busy |
| `D005` | Tom Williams | Newtown | Available |

### Validation to Test

- **Phone field**: enter letters or fewer than 10 digits → error shown
- **Pickup date/time**: select a past date/time → rejected with error
- **Admin search**: type `BRN1` or `INVALID` → format error shown
- **Track booking**: try `BRN99999` → "No booking found"

> **Note:** localStorage data persists across page refreshes. To reset to the original sample data, open browser DevTools → Application → Local Storage → delete the `cabsOnline_bookings` and `cabsOnline_drivers` keys, then refresh the page.

---

## 7. Limitations / Known Issues

- **localStorage only**: Data is stored in the browser and is not shared between devices or users. Clearing browser data will reset all bookings and drivers.
- **No authentication**: The admin dashboard has no login — anyone with the URL can access it. This is intentional for the prototype.
- **No real-time updates**: If the same app is open in two browser tabs, changes in one tab won't automatically appear in the other without refreshing.
- **Estimated arrival**: The "15 minutes" arrival estimate on the tracking page is a static placeholder, not calculated from real driver location.
- **No pagination**: All bookings and drivers are shown in a single table. Large datasets could become unwieldy.
- **BRN00001 urgency window**: The first sample booking is seeded with a pickup 2 hours from the moment the app first loads. After that window passes it will no longer appear as urgent — create a new booking to test the urgent filter again.

---

## 8. Reflection on AI-Supported Development Process

This project was developed with the assistance of an AI coding agent (Replit Agent).

**What the AI contributed:**
- Generated the initial project scaffold and configuration (Vite, TypeScript, Tailwind CSS, shadcn/ui)
- Wrote the majority of the component code across all four pages
- Set up routing, form validation logic (Zod schemas), and localStorage utilities
- Applied a consistent visual theme and responsive layout
- Suggested and implemented the data models for bookings and drivers
- Added the PDF confirmation receipt feature using jsPDF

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
