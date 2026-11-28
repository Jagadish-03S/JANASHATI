# JANASATHI - Database Architecture & Design Document

Database: **PostgreSQL** (Production) / **SQLite** (Local Zero-Config Development)  
ORM: **Prisma ORM (v5.22.0)**

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o| UserProfile : "has"
    User ||--o| Organization : "operates"
    User ||--o| VolunteerProfile : "has"
    User ||--o{ Complaint : "submits"
    User ||--o{ AssistanceRequest : "requests"
    User ||--o{ SavedService : "saves"
    User ||--o{ SavedScheme : "bookmarks"
    User ||--o{ Notification : "receives"
    User ||--o{ AIConversation : "participates"
    User ||--o{ AuditLog : "initiates"

    ServiceCategory ||--o{ PublicService : "categorizes"
    PublicService ||--o{ SavedService : "saved_by"

    SchemeCategory ||--o{ GovernmentScheme : "categorizes"
    GovernmentScheme ||--o{ SavedScheme : "saved_by"

    Department ||--o{ Complaint : "assigned_to"
    Complaint ||--o{ ComplaintImage : "contains"
    Complaint ||--o{ ComplaintUpdate : "progresses_through"

    Organization ||--o{ OrganizationVerification : "verified_via"
    Organization ||--o{ AssistanceRequest : "sponsors"

    VolunteerProfile ||--o{ AssistanceAssignment : "assigned_to"
    AssistanceRequest ||--o{ AssistanceAssignment : "fulfilled_by"

    AIConversation ||--o{ AIMessage : "contains"
```

---

## 2. Complete Model Catalog (21 Models)

1. **User**: Authentication credentials, role (`CITIZEN`, `VOLUNTEER`, `NGO`, `ADMIN`), account status.
2. **UserProfile**: Demographics, preferred language (`English`, `Kannada`, `Hindi`), district, city, income, occupation.
3. **ServiceCategory**: 10 essential public service categories with UI icons.
4. **PublicService**: Verified service facilities in Davanagere with coordinates, phone, hours, and official source.
5. **SchemeCategory**: 10 welfare categories (Education, Healthcare, Agriculture, Women Welfare, Seniors, etc.).
6. **GovernmentScheme**: Welfare schemes with eligibility criteria, benefits, documents, and application links.
7. **SavedScheme**: Citizen bookmarks for schemes.
8. **SavedService**: Citizen bookmarks for essential services.
9. **Department**: Municipal entities (CCCD, PWD, KUWSDB, BESCOM/HESCOM, Health Dept, District Police).
10. **Complaint**: Civic grievances with unique tracking IDs (`JNS-YYYY-XXXXX`), status timeline, and coordinates.
11. **ComplaintImage**: Photos uploaded as evidence.
12. **ComplaintUpdate**: Status history entries with updater remarks.
13. **Organization**: NGO profiles, registration numbers, verification status, and contact details.
14. **OrganizationVerification**: Administrative verification documents and reviewer remarks.
15. **VolunteerProfile**: Skills, preferred localities in Davanagere, availability.
16. **AssistanceRequest**: Community mutual aid requests with privacy-protected approximate locality.
17. **AssistanceAssignment**: Volunteer-to-request fulfillment assignment records.
18. **Notification**: In-app notifications for status updates and scheme recommendations.
19. **AIConversation**: Persisted conversational threads with JANASATHI AI.
20. **AIMessage**: Individual user and model messages with citation sources.
21. **AuditLog**: Immutable security audit records for administrative actions and security events.

---

## 3. Switching to Production Managed PostgreSQL

To switch from local SQLite to Managed PostgreSQL (e.g. Render, Railway, Supabase, Neon):
1. Rename or copy `prisma/schema.postgresql.prisma` to `prisma/schema.prisma`.
2. Update your `DATABASE_URL` in `.env` to:
   ```env
   DATABASE_URL="postgresql://user:password@host:5432/janasathi?schema=public&sslmode=require"
   ```
3. Run migrations:
   ```bash
   npx prisma migrate deploy
   npx tsx prisma/seed.ts
   ```
