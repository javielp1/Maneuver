# MANEUVER

MANEUVER is my COMP 306 Mobile App Development project at Ithaca College. It helps training clients book sessions and lets trainers review their clients, schedule, and workouts. The first sprint explored a fitness community app. The current version focuses on personal training.

## Client and trainer demos

- **Client (Jordan Lee).** Home shows the next booked session, today's schedule, goal progress, and current coaches. My Trainers opens trainer details. Booking has filters and lets Jordan book or cancel eligible sessions. Profile shows fitness goals, attendance, coaching history, and personal details.
- **Trainer (Chris Morgan).** Home shows today's schedule. My Clients supports search and opens client details. Sessions shows upcoming sessions, history, and confirmed clients. Workouts is a searchable library for Chris's workouts.

| Client booking | Trainer client list |
| --- | --- |
| <img src="docs/screenshots/client-booking.jpg" width="245" alt="Client Booking tab with date and trainer filters and available session cards"> | <img src="docs/screenshots/trainer-clients.jpg" width="245" alt="Trainer My Clients tab with search and coaching filters"> |

The screenshots are from the mobile development poster. Dates and availability depend on the demo's saved data.

## Run on iOS or Android

Use Node.js 22.13+ on the 22.x line, 24.3+ on the 24.x line, or 26+.

```sh
npm ci
npm start
```

Scan the Expo QR code with an Expo Go version compatible with the project's Expo SDK, or open a configured iOS simulator or Android emulator. The demo is designed for iOS and Android.

```sh
npm run typecheck
npm test
```

The test suite includes seven checks for the current demo and five tests kept from the original prototype.

## Demo data

The app uses React Native, TypeScript, Expo Router, and AsyncStorage. Both roles use the same local bookings and sessions. On first launch the app creates its sample schedule. AsyncStorage keeps session dates, booking changes, attendance, and fitness goals on the device.

The sample data follows the COMP 275 database design. Bookings link clients and sessions, attendance links to bookings, and sessions may have a workout. A coaching period uses the client ID, trainer ID, and start date together. The SQL design has a separate trainer specialization table. The mobile demo keeps those values in each trainer's list.

The app requests a trainer directory separately. The visible demo uses fictional local records and does not write changes to PostgreSQL. The role switch is for demonstration. There is no sign-in or payment flow.
