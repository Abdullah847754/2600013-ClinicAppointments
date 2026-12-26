# Clinic Appointments
Name: Abdullah Rasheed | Reg No: 2600013

A clinic booking app with patient and admin roles.

Run: `npm install`, then `npm run dev`

Repository: https://github.com/Abdullah847754/2600013-ClinicAppointments

- D = 3, API failure rate 9% (`FAILURE_RATE` in `src/api.js`)
- Hard features: H4 undo and H10 import/export (fixed), H1 time conflict and H8 statistics (chosen)
- SPECIAL RULE (price): Rs. 2000, with a 20% surcharge (Rs. 2400) at or after 5 PM
- App clock starts on 1 December 2026 09:00; admin buttons are on the Home page

| ID | Requirement | Status |
|----|-------------|--------|
| C1 | Fake login, Context, localStorage | Done |
| C2 | Protected routes | Done |
| C3 | Role guard | Done |
| C4 | Search, filters, sort | Done |
| C5 | Details page | Done |
| C6 | CRUD with one form | Done |
| C7 | Client and API validation | Done |
| C8 | Delete confirmation modal | Done |
| C9 | Related data | Done |
| C10 | Redux Toolkit slices | Done |
| C11 | Versioned storage, reset | Done |
| C12 | Derived values with useMemo | Done |
| C13 | Loading, error, retry, success | Done |
| C14 | Responsive, phone menu | Done |
| C15 | Accessibility basics | Done |
| C16 | Light and dark theme | Done |
| C17 | 404 and empty states | Done |
| C18 | Clean code | Done |

## Known gaps
- Project board does not have user stories with story points or sprint-end screenshots.
- Git commits were not spread across the planned sprint dates.
- Screenshots below do not cover every item in the handout.

## Screenshots
![loginpage](screenshots/loginpage.png)

![undo](screenshots/undo.png)

![cancelpopup](screenshots/cancelpopup.png)

![timeclashes](screenshots/timeclashes.png)

![eveningfee](screenshots/eveningfee.png)

![statistics](screenshots/statistics.png)

![wrongimportfile](screenshots/wrongimportfile.png)

![darkmode](screenshots/darkmode.png)

![greentick](screenshots/greentick.png)

