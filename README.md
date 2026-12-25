# FeastFlow — Catering Service Management Platform

**Live URL:** `https://feastflow.vercel.app` *(update with your deployed production URL)*

## Purpose

FeastFlow is a centralized catering service management platform that connects event hosts (Customers) with verified Catering Managers and platform Administrators. Customers can explore fixed-price catering packages with full menu transparency, submit booking requests, track event preparation progress, and pay securely online after service completion.

## Key Features

- **Public Catering Discovery:**
  - Dynamic **Popular Catering Categories** and **Featured Catering Packages** on the homepage.
  - Full **All Catering Packages** catalog (`/packages`) with backend-driven search, category filter, price range filter, sorting (Low to High / High to Low), and pagination.
  - Detailed package view (`/packages/[id]`) with included menu items, manager info, and booking request modal.
- **Authentication & Role-Based Access Control (RBAC):**
  - Powered by **BetterAuth** with MongoDB adapter and JWT verification on the Express backend.
  - Email/password and Google social login, with protected dashboards for **Customer**, **Catering Manager**, and **Admin**.
- **Pay-After-Service-Completion Booking & Stripe Checkout:**
  - Fixed per-person pricing calculated server-side (`pricePerPerson * guestCount`).
  - Manager workflow: `Pending` → `Confirmed` → `Preparation` → `In Progress` → `Completed`.
  - Stripe Checkout integration with backend session verification (`/api/v1/payments/verify`) and duplicate payment protection.
- **Role-Specific Dashboards:**
  - **Customer Dashboard:** Overview analytics, explore packages, my bookings, booking details & progress tracking, Stripe payment & payment history, and profile management.
  - **Manager Dashboard:** Overview & revenue analytics, catering package & menu CRUD, booking request accept/reject, event progress updates, payment overview, and personal + business profile management.
  - **Admin Dashboard:** Platform-wide MongoDB aggregation analytics, catering manager authorization & status control, customer role management, package moderation, category CRUD, all bookings filter, transaction monitor, and profile management.
- **FeastFlow Assistant (AI Chatbot):**
  - Grounded Google Gemini AI assistant recommending real packages, menus, and answering booking/payment FAQs.
- **UX, Validation & Error Handling:**
  - Route-level loading states, custom 404 Not Found, Error boundary, Unauthorized page, client + server form validation, toast notifications, and responsive mobile/tablet/desktop layouts.

## NPM Packages Used (`web/package.json`)

- `next` (`^15.2.4`) — React App Router framework
- `react` & `react-dom` (`^19.0.0`) — UI library
- `better-auth` (`^1.7.31`) — Authentication, MongoDB adapter, and JWT plugin
- `mongodb` (`^7.10.1`) — Database driver for BetterAuth adapter
- `@base-ui/react` (`^1.0.0`) — Accessible UI primitives
- `lucide-react` (`^0.511.0`) — Icon library
- `tailwindcss` (`^4.1.3`) & `@tailwindcss/postcss` — Utility-first CSS
- `class-variance-authority`, `clsx`, `tailwind-merge` — Styling utilities
- `next-themes` (`^0.4.6`) — Theme provider
- `tw-animate-css` (`^1.3.0`) — CSS animations
- `typescript` (`^5.8.2`), `@types/node`, `@types/react`, `@types/react-dom` — TypeScript support
- `shadcn` (`^2.7.0`) — UI component tooling
