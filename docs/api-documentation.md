# JANASATHI - REST API Documentation

Base URL: `http://localhost:5000/api` (Development) or `/api` (Production)

---

## 1. System Health

### `GET /api/health`
Returns the operational health and regional deployment metadata of the platform.

**Response (200 OK):**
```json
{
  "status": "UP",
  "platform": "JANASATHI",
  "version": "1.0.0",
  "region": "Davanagere, Karnataka",
  "timestamp": "2025-11-26T18:00:00.000Z"
}
```

---

## 2. Authentication & User Management

### `POST /api/auth/register/citizen`
Registers a new citizen account with auto-verification.
- **Request Body:**
  ```json
  {
    "name": "Ramesh Patil",
    "email": "ramesh@example.com",
    "phone": "9845012345",
    "password": "Password@123",
    "preferredLanguage": "Kannada",
    "district": "Davanagere",
    "city": "Davanagere",
    "address": "#142, 3rd Main, PJ Extension"
  }
  ```

### `POST /api/auth/register/volunteer`
Registers a new volunteer with skills, locality preferences, and availability.
- **Request Body:** Same as citizen plus `skills` (array), `preferredAreas` (array), and `availability` (string).

### `POST /api/auth/register/ngo`
Registers a community organization or NGO for administrative verification.
- **Request Body:** Organization profile, registration certificate number, official contact email, and address.

### `POST /api/auth/login`
Authenticates a user and issues JWT access and refresh tokens.
- **Request Body:**
  ```json
  {
    "email": "citizen@janasathi.in",
    "password": "Citizen@123"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "token": "eyJhbGciOi...",
    "refreshToken": "eyJhbGci...",
    "user": {
      "id": "uuid",
      "name": "Ramesh Patil",
      "email": "citizen@janasathi.in",
      "role": "CITIZEN"
    }
  }
  ```

---

## 3. Essential Public Services

### `GET /api/services`
Discovers verified public services with optional distance calculation.
- **Query Parameters:**
  - `category`: `HOSPITALS`, `BLOOD_BANKS`, `PHARMACIES`, `POLICE_STATIONS`, `FIRE_STATIONS`, etc.
  - `district`: Filter by district (default: `Davanagere`).
  - `latitude`, `longitude`: User GPS coordinates for distance calculation.
  - `radiusKm`: Search radius (default `50`).
  - `search`: Name or locality keyword.

### `POST /api/services/:id/favorite` *(Auth Required)*
Toggles bookmark status of a service for the logged-in citizen.

---

## 4. Government Welfare Schemes

### `GET /api/schemes`
Lists active state and national welfare schemes with benefits and document checklists.
- **Query Parameters:**
  - `category`: Scheme category code.
  - `state`: State jurisdiction (default: `Karnataka`).
  - `search`: Keyword search.

### `POST /api/schemes/check-eligibility`
Intelligent demographic questionnaire calculation.
- **Request Body:**
  ```json
  {
    "gender": "Female",
    "age": 28,
    "annualIncome": 180000,
    "occupation": "Homemaker",
    "isBPL": true,
    "hasDisability": false,
    "isStudent": false
  }
  ```
- **Response (200 OK):**
  Returns personalized recommendations with percentage match score, matching reasons, and statutory disclaimer.

---

## 5. Civic Complaints & Grievance Redressal

### `POST /api/complaints` *(Auth Required)*
Files a new civic complaint with optional GPS coordinates and photo attachments.
- **Request Body:**
  ```json
  {
    "title": "Deep hazardous pothole on PJ Extension 2nd Main Road",
    "category": "POTHOLES",
    "description": "Hazardous crater in front of post office.",
    "priority": "HIGH",
    "district": "Davanagere",
    "city": "Davanagere",
    "locality": "PJ Extension, Davanagere",
    "latitude": 14.4668,
    "longitude": 75.9212,
    "imageUrls": ["/uploads/jns-sample.jpg"]
  }
  ```

### `GET /api/complaints/:trackingId`
Retrieves public status timeline and municipal updates by tracking ID.

### `PATCH /api/complaints/:trackingId/status` *(Admin Only)*
Updates grievance state (`SUBMITTED` -> `UNDER_REVIEW` -> `ASSIGNED` -> `IN_PROGRESS` -> `RESOLVED`), assigns department, and adds official notes.

---

## 6. Community Help Network

### `POST /api/community/requests` *(Auth Required)*
Posts a confidential assistance request.
- **Request Body:**
  ```json
  {
    "title": "Monthly prescription delivery for senior citizen",
    "assistanceType": "ELDERLY_SUPPORT",
    "description": "Need medicine pickup from Jan Aushadhi Kendra.",
    "urgency": "HIGH",
    "district": "Davanagere",
    "city": "Davanagere",
    "approximateArea": "Near Kuvempu Park, Davanagere"
  }
  ```

### `POST /api/community/requests/:id/accept` *(Volunteer Only)*
Accepts assignment to fulfill a community assistance request.

---

## 7. JANASATHI AI Assistant

### `POST /api/ai/chat`
Server-side integration with Google Gemini API with verified database grounding and multi-lingual fallback.
- **Request Body:**
  ```json
  {
    "message": "Where is the nearest 24/7 blood bank in Davanagere?",
    "language": "English"
  }
  ```
