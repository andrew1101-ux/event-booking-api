# 🎟️ Event Booking System API

## About

The Event Booking System API is a backend REST application designed to solve the challenge of managing events, venues, and attendee registrations through a structured, reliable HTTP interface. In real-world scenarios — concerts, academic seminars, corporate gatherings, or community activities — organizers need a dependable way to create events, assign them to venues, manage attendee sign-ups, and track slot availability. Without a proper system, double bookings, over-capacity registrations, and lost attendee records become common problems that damage the experience for both organizers and participants.

This API manages four entities: **Venues**, **Events**, **Attendees**, and **Registrations**. A venue can host many events (one-to-many), and an attendee can register for many events while an event can have many attendees (many-to-many through the Registration table). Each registration tracks the status — `confirmed` or `cancelled` — so the system always knows how many slots remain. When a POST request is made to register an attendee, the API automatically checks slot availability and prevents duplicate registrations, enforcing business rules at the data layer rather than relying on the client.

The project follows the MVC (Model-View-Controller) architecture pattern. Routes only define paths and delegate to controllers; controllers hold all business logic and database queries; models define the data structure and relationships. All sensitive configuration — database host, port, credentials — are loaded from a `.env` file using dotenv, and that file is excluded from version control via `.gitignore`. A custom logger middleware logs every incoming request with its HTTP method, URL, and timestamp. A 404 catch-all handler returns a JSON response for undefined routes, and a global error handler with exactly four parameters handles all unexpected server errors without exposing stack traces to clients.

The API was developed as the CPE 114 Software Design Final Project at Mariano Marcos State University, College of Engineering, Department of Computer Engineering.

---

## Tech Stack

| Technology | Version  | Purpose                        |
|------------|----------|--------------------------------|
| Node.js    | 20.x     | Runtime environment            |
| Express.js | ^4.19.2  | Web framework and routing      |
| Sequelize  | ^6.37.3  | ORM for data modeling          |
| MySQL      | 8.x      | Relational database            |
| mysql2     | ^3.9.7   | MySQL driver for Sequelize     |
| dotenv     | ^16.4.5  | Environment variable loading   |

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/event-booking-api.git
cd event-booking-api
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your MySQL credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=event_booking_db
DB_USER=root
DB_PASS=your_password
PORT=3000
```

### 4. Create the Database

In your MySQL client:

```sql
CREATE DATABASE event_booking_db;
```

Sequelize will auto-create all tables on first startup via `sequelize.sync()`.

### 5. Start the Server

```bash
npm start
```

You should see:
```
Database synced successfully
Event Booking API server running on http://localhost:3000
```

---

## Database Schema

### `venues` Table

| Column       | Type         | Constraints        |
|--------------|--------------|--------------------|
| id           | INT          | PK, Auto Increment |
| name         | VARCHAR(150) | NOT NULL           |
| address      | VARCHAR(255) | NOT NULL           |
| city         | VARCHAR(100) | NOT NULL           |
| capacity     | INT          | NOT NULL           |
| contactEmail | VARCHAR(150) | nullable           |
| createdAt    | DATETIME     | auto               |
| updatedAt    | DATETIME     | auto               |

### `events` Table

| Column      | Type           | Constraints         |
|-------------|----------------|---------------------|
| id          | INT            | PK, Auto Increment  |
| title       | VARCHAR(200)   | NOT NULL            |
| description | TEXT           | nullable            |
| category    | VARCHAR(100)   | nullable            |
| eventDate   | DATETIME       | NOT NULL            |
| ticketPrice | DECIMAL(10,2)  | NOT NULL, default 0 |
| maxSlots    | INT            | NOT NULL            |
| venueId     | INT            | FK → venues.id      |
| createdAt   | DATETIME       | auto                |
| updatedAt   | DATETIME       | auto                |

### `attendees` Table

| Column    | Type         | Constraints        |
|-----------|--------------|--------------------|
| id        | INT          | PK, Auto Increment |
| name      | VARCHAR(100) | NOT NULL           |
| email     | VARCHAR(150) | NOT NULL, UNIQUE   |
| phone     | VARCHAR(20)  | nullable           |
| createdAt | DATETIME     | auto               |
| updatedAt | DATETIME     | auto               |

### `registrations` Table (Junction)

| Column       | Type                        | Constraints             |
|--------------|-----------------------------|-------------------------|
| id           | INT                         | PK, Auto Increment      |
| attendeeId   | INT                         | FK → attendees.id       |
| eventId      | INT                         | FK → events.id          |
| registeredAt | DATETIME                    | NOT NULL                |
| status       | ENUM('confirmed','cancelled') | NOT NULL, default: 'confirmed' |
| createdAt    | DATETIME                    | auto                    |
| updatedAt    | DATETIME                    | auto                    |

---

## Relationship Diagram (ER Diagram)

```
+---------+          +---------+          +----------+
|  Venue  |          |  Event  |          | Attendee |
+---------+          +---------+          +----------+
| id (PK) |1       * | id (PK) |          | id (PK)  |
| name    |--------->| title   |          | name     |
| address |          | desc    |*        *| email    |
| city    |          | category|--------->| phone    |
| capacity|          | eventDt |  Reg.    +----------+
| email   |          | price   |
+---------+          | maxSlots|
                     | venueId |
                     +---------+

     Registration (Junction Table)
     +----------------+
     | id (PK)        |
     | attendeeId (FK)|
     | eventId (FK)   |
     | registeredAt   |
     | status         |
     +----------------+

Relationships:
  Venue    1 ──── * Event       (One-to-Many)
  Attendee * ──── * Event       (Many-to-Many via Registration)
```

---

## API Reference

### Venues

| Method | Path          | Request Body                                          | Description           | Status |
|--------|---------------|-------------------------------------------------------|-----------------------|--------|
| GET    | /venues       | —                                                     | Get all venues        | 200    |
| GET    | /venues/:id   | —                                                     | Get venue with events | 200    |
| POST   | /venues       | `{ name*, address*, city*, capacity*, contactEmail }` | Create venue          | 201    |
| PUT    | /venues/:id   | `{ name, address, city, capacity, contactEmail }`     | Update venue          | 200    |
| DELETE | /venues/:id   | —                                                     | Delete venue          | 200    |

### Events

| Method | Path          | Request Body                                                              | Description              | Status |
|--------|---------------|---------------------------------------------------------------------------|--------------------------|--------|
| GET    | /events       | —                                                                         | Get all events           | 200    |
| GET    | /events/:id   | —                                                                         | Get event + attendees    | 200    |
| POST   | /events       | `{ title*, eventDate*, maxSlots*, venueId*, description, category, ticketPrice }` | Create event  | 201    |
| PUT    | /events/:id   | `{ title, eventDate, maxSlots, venueId, description, category, ticketPrice }` | Update event         | 200    |
| DELETE | /events/:id   | —                                                                         | Delete event             | 200    |

### Attendees

| Method | Path            | Request Body                       | Description              | Status |
|--------|-----------------|------------------------------------|--------------------------|--------|
| GET    | /attendees      | —                                  | Get all attendees        | 200    |
| GET    | /attendees/:id  | —                                  | Get attendee + events    | 200    |
| POST   | /attendees      | `{ name*, email*, phone }`         | Create attendee          | 201    |
| PUT    | /attendees/:id  | `{ name, email, phone }`           | Update attendee          | 200    |
| DELETE | /attendees/:id  | —                                  | Delete attendee          | 200    |

### Relationship Endpoints

| Method | Path                                        | Description                                  | Status |
|--------|---------------------------------------------|----------------------------------------------|--------|
| POST   | /attendees/:attendeeId/register/:eventId    | Register attendee for an event               | 201    |
| DELETE | /attendees/:attendeeId/unregister/:eventId  | Cancel attendee's registration               | 200    |
| GET    | /events/:eventId/attendees                  | List confirmed attendees + slot availability | 200    |

### Registrations

| Method | Path            | Description               | Status |
|--------|-----------------|---------------------------|--------|
| GET    | /registrations  | Get all registration logs | 200    |

> Fields marked with `*` are required.

---

## Example Responses

**GET /events/1**
```json
{
  "id": 1,
  "title": "Tech Summit 2025",
  "category": "Conference",
  "eventDate": "2025-08-15T09:00:00.000Z",
  "ticketPrice": "299.00",
  "maxSlots": 100,
  "Venue": { "id": 1, "name": "SM Mall of Asia Arena", "city": "Pasay" },
  "Attendees": [
    {
      "id": 2,
      "name": "Maria Santos",
      "email": "maria@email.com",
      "Registration": { "id": 1, "registeredAt": "2025-07-01T10:00:00.000Z", "status": "confirmed" }
    }
  ]
}
```

**GET /events/1/attendees**
```json
{
  "event": { "id": 1, "title": "Tech Summit 2025", "eventDate": "2025-08-15T09:00:00.000Z", "maxSlots": 100 },
  "confirmedCount": 42,
  "availableSlots": 58,
  "attendees": [...]
}
```

---

## Error Responses

| Status | When it occurs                             | JSON Shape                                                        |
|--------|--------------------------------------------|-------------------------------------------------------------------|
| 400    | Missing required fields / invalid input    | `{ "error": "Validation Error", "message": "..." }`              |
| 400    | Duplicate email / already registered       | `{ "error": "Validation Error", "message": "..." }`              |
| 400    | Event slots full                           | `{ "error": "Unavailable", "message": "No slots available..." }` |
| 404    | Record not found                           | `{ "error": "Not Found", "message": "..." }`                     |
| 404    | Unknown route                              | `{ "error": "Route not found", "message": "Cannot GET /xyz" }`   |
| 500    | Unexpected server error                    | `{ "error": "Internal Server Error", "message": "..." }`         |
