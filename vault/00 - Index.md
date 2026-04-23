# Ashurbanipal — Engineering Vault

> A living engineering reference for the Ashurbanipal board game collection tracker.  
> Updated at the end of every session and before context compression.  
> **Last updated: 2026-04-23**

---

## Navigation

| Note | Contents |
|------|----------|
| [01 - Architecture Overview](01%20-%20Architecture%20Overview.md) | System design, data flow, SOLID principles |
| [02 - Tech Stack](02%20-%20Tech%20Stack.md) | All libraries, versions, and why each was chosen |
| [03 - Database Schema](03%20-%20Database%20Schema.md) | All tables, columns, RLS policies, migrations |
| [04 - Authentication](04%20-%20Authentication.md) | Supabase Auth, Google OAuth, magic link |
| [05 - Collection Features](05%20-%20Collection%20Features.md) | Games, grouping, editing, expansions |
| [06 - UI Components](06%20-%20UI%20Components.md) | Every component, its props, and responsibility |
| [07 - Themes](07%20-%20Themes.md) | Three-theme system, CSS tokens, colorblind palette |
| [08 - BGG API Integration](08%20-%20BGG%20API%20Integration.md) | BGG XML API v2, proxy setup, CSV fallback |
| [09 - Services & Hooks](09%20-%20Services%20%26%20Hooks.md) | All service functions and React hooks |
| [10 - Deployment](10%20-%20Deployment.md) | Vercel config, env vars, build pipeline |

---

## Project at a Glance

**Name:** Ashurbanipal  
**Purpose:** Personal and public board game collection tracker with ratings, play counts, wishlists, and future user comparison charts.  
**Owner:** seroth77@gmail.com  
**Repo:** `C:\Users\Serov2025\Ashurbanipal`  
**Live URL:** Not yet deployed  

**Core rules:**
- SOLID principles strictly enforced in all code
- Planning approval required before any code is written
- CSS custom properties for all theming — no hardcoded colors in components
- Pure functions for all data transformation logic (no React in services)
