# JANASATHI - System Architecture Document
**Tagline:** One Platform. Countless Ways to Help.

---

## 1. High-Level System Architecture

JANASATHI is architected as a high-performance, modular civic technology platform built to connect citizens, non-governmental organizations (NGOs), verified community volunteers, and municipal administrative departments.

```mermaid
graph TD
    subgraph ClientLayer["Frontend Client (React + Vite + Tailwind CSS)"]
        UI["Modern Civic Design System (#123B5D, #0F8B83, #F2A541)"]
        Router["React Router v7 SPA Routing"]
        AuthCtx["Auth Context (JWT State & Refresh Handler)"]
        MapEngine["Interactive Map (Leaflet + OpenStreetMap)"]
        ChatUI["JANASATHI AI Floating & Fullpage Chatbot"]
        AdminUI["Admin Dashboard (Recharts Analytics & Moderation)"]
    end

    subgraph APILayer["Backend REST API (Node.js + Express + TypeScript)"]
        SecMW["Security Layer (Helmet, CORS, Rate-Limiting, Multer)"]
        AuthMW["RBAC Middleware (Citizen, Volunteer, NGO, Admin)"]
        ServicesCtrl["Services Controller & Haversine Distance Engine"]
        SchemesCtrl["Government Scheme Eligibility Evaluation Engine"]
        ComplaintsCtrl["Complaints & Duplicate Detection Engine"]
        CommunityCtrl["Community Help & Volunteer Assignment Engine"]
        AICtrl["JANASATHI AI Engine (Gemini API + Civic Grounding)"]
    end

    subgraph DataLayer["Persistence Layer"]
        PrismaORM["Prisma ORM (v5)"]
        SQLiteLocal["SQLite Local Engine (Zero-dependency local execution)"]
        PostgresProd["PostgreSQL Managed Cluster (Render / Railway / Supabase)"]
        StorageEngine["Disk Storage (Local / Cloudinary / Supabase S3)"]
    end

    UI --> Router
    Router --> AuthCtx
    Router --> MapEngine
    Router --> ChatUI
    Router --> AdminUI

    AuthCtx --> SecMW
    MapEngine --> ServicesCtrl
    ChatUI --> AICtrl
    AdminUI --> ComplaintsCtrl

    SecMW --> AuthMW
    AuthMW --> ServicesCtrl
    AuthMW --> SchemesCtrl
    AuthMW --> ComplaintsCtrl
    AuthMW --> CommunityCtrl
    AuthMW --> AICtrl

    ServicesCtrl --> PrismaORM
    SchemesCtrl --> PrismaORM
    ComplaintsCtrl --> PrismaORM
    CommunityCtrl --> PrismaORM
    AICtrl --> PrismaORM

    PrismaORM --> SQLiteLocal
    PrismaORM -.-> PostgresProd
```

---

## 2. Security & RBAC Permission Matrix

| Resource / Capability | Public / Guest | Citizen | Volunteer | NGO | Admin |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Browse Public Services** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Search Schemes & Check Eligibility** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Track Complaint by Tracking ID** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Interact with JANASATHI AI** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Submit Civic Complaints** | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Request Community Assistance** | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Accept Community Aid Assignment** | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Manage NGO Profile & Fulfill Requests** | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Update Complaint Status & Assign Dept** | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Approve / Verify NGO Registrations** | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Suspend / Activate Citizen Accounts** | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Inspect System Audit Logs** | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 3. Civic Duplicate Complaint Detection Engine

To prevent redundant duplicate dispatches to municipal engineers, JANASATHI implements intelligent geo-spatial and category correlation:

```mermaid
flowchart TD
    A["Citizen Submits Complaint with GPS & Locality"] --> B{"Active Complaints in Same Category?"}
    B -- No --> C["Generate Unique Tracking ID (JNS-YYYY-XXXXX)"]
    B -- Yes --> D["Compute Haversine Distance to Nearby Tickets"]
    D --> E{"Distance <= 250 meters?"}
    E -- No --> C
    E -- Yes --> F["Flag Potential Duplicate Warning"]
    F --> G["Store Complaint Linked to Citizen"]
    G --> H["Present Consolidation Banner to Citizen & Ward Admin"]
```

---

## 4. Privacy-First Masking Architecture

For vulnerable citizens requesting sensitive community assistance (e.g., food ration emergencies, elderly mobility assistance):
- Public listings and general users only see the **approximate neighborhood/locality** (e.g. *"Near Kuvempu Park, Davanagere"*).
- Exact street numbers, landmarks, and citizen phone numbers are cryptographically restricted to:
  1. The citizen themselves.
  2. The specifically assigned background-checked volunteer or verified NGO.
  3. Authorized municipal administrators.

---

## 5. Regional Expansion Model

- **Phase 1 (Active):** Davanagere District (Corporation, Harihar, Honnali, Channagiri).
- **Phase 2 (Karnataka Statewide):** Automated partitioning by District (Bengaluru, Mysuru, Hubballi-Dharwad, Belagavi, Mangaluru, Kalaburagi, etc.).
- **Phase 3 (National Scaling):** Multi-tenant state/district database indexing with state-specific departmental integration.
