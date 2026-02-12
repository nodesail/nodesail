# Nodesail - Cloud Shipping Services

A modern, full-stack cloud shipping service platform built with Next.js 15, featuring application deployment, pricing calculators, domain checking, and user management.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Core Modules](#core-modules)
- [Database Schema](#database-schema)

---

## Overview

Nodesail is a comprehensive cloud shipping service platform that enables developers to ship and deploy serverless applications. The platform provides multi-tier pricing, domain checking, user management, and administrative capabilities.

---

## Key Features

### Core Functionality
- Application shipping and deployment management
- Interactive pricing calculator with currency conversion
- Domain availability checker
- Free tier management system
- Custom application request handling
- Automated backup and restore

### User Management
- Multi-role system (User, Admin, Super Admin)
- OAuth authentication
- Email verification and password reset
- Account suspension capabilities
- Profile management

### UI/UX
- Responsive, mobile-first design
- Dark/Light mode with system awareness
- Skeleton loading states
- Multi-language support
- Currency selector
- AI-powered chat widget

### Developer Features
- RESTful API design
- Redis caching for performance
- Database query optimization
- Comprehensive error handling
- SEO optimization with SSR
- Full TypeScript implementation

---

## Technology Stack

### Frontend
- Next.js 15.3.2 (App Router)
- React 18.2
- Tailwind CSS 3.3
- Radix UI components
- Framer Motion
- TypeScript

### Backend
- Node.js
- Next.js API Routes
- NextAuth.js 4.24
- Prisma ORM 6.8
- Zod validation

### Database
- PostgreSQL (split architecture)
  - Business Logic Database
  - User Management Database
- Redis cache

---

## Architecture

### Application Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Next.js App                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Frontend   │  │   API Routes │  │  Middleware  │     │
│  │  (React/TSX) │  │  (REST API)  │  │   (Auth)     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Redis      │    │  PostgreSQL  │    │  PostgreSQL  │
│   Cache      │    │  (Business)  │    │   (Users)    │
└──────────────┘    └──────────────┘    └──────────────┘
```

### Database Architecture

**Split Database Design:**
- **Business Database**: Applications, configurations, pricing, services
- **User Database**: Users, accounts, sessions, verification tokens

Benefits:
- Independent scaling
- Security isolation
- Simplified backup strategies
- Data regulation compliance

### Caching Strategy

**Multi-Layer Caching:**
1. **Redis Cache**: API responses, sessions, frequently accessed data
2. **Next.js Cache**: Static pages, API routes with revalidation
3. **Browser Cache**: Static assets, images

---

## Project Structure

```
nodesail/
├── app/                          # Next.js App Router
│   ├── (site)/                   # Public pages
│   │   ├── applications/         # Application catalog
│   │   ├── domain-checker/       # Domain checker
│   │   ├── pricing-calculator/   # Pricing calculator
│   │   └── page.tsx              # Homepage
│   ├── api/                      # API Routes
│   │   ├── auth/                 # Authentication
│   │   ├── applications/         # Application management
│   │   ├── users/                # User management
│   │   ├── pricing/              # Pricing API
│   │   ├── backup/               # Backup system
│   │   └── ...
│   ├── dashboard/                # User dashboard
│   │   ├── admin/                # Admin panel
│   │   ├── profile/              # User profile
│   │   └── ...
│   └── auth/                     # Auth pages
├── components/                   # React components
│   ├── auth/                     # Auth components
│   ├── domain/                   # Domain checker
│   ├── pricing/                  # Pricing calculator
│   └── ui/                       # UI components
├── lib/                          # Utilities
│   ├── auth/                     # Auth utilities
│   ├── contexts/                 # React contexts
│   ├── services/                 # Business logic
│   ├── db.ts                     # Database client
│   └── redis.ts                  # Redis client
├── prisma/                       # Database
│   ├── schema.prisma             # Business schema
│   └── user-schema.prisma        # User schema
└── public/                       # Static assets
```

---

## Core Modules

### 1. Authentication System
**Location**: `app/api/auth/`, `lib/auth/`

- Credentials and OAuth authentication
- Email verification flow
- Password reset functionality
- JWT session management
- Role-based access control

### 2. Pricing Calculator
**Location**: `components/pricing/`, `app/api/pricing/`

- Real-time pricing calculations
- Multiple service types support
- Currency conversion
- PDF invoice generation
- Configuration persistence

### 3. Domain Checker
**Location**: `components/domain/`, `app/api/check-domain/`

- Multi-registrar availability checking
- Real-time status updates
- Pricing information display

### 4. Application Management
**Location**: `app/api/applications/`

- Application catalog
- Free tier requests
- Custom application requests
- Configuration management

### 5. User Dashboard
**Location**: `app/dashboard/`

- Profile management
- Service overview
- Admin panel

### 6. Caching System
**Location**: `lib/redis/`, `lib/cache-manager.ts`

- Redis-based caching
- Automatic invalidation
- Cache warming
- Query result caching

### 7. Backup System
**Location**: `app/api/backup/`

- Automated backups
- Local and cloud storage
- Restore functionality
- Scheduled backups

---

## Database Schema

### Business Database

**Key Models:**
- `Application` - Available applications
- `Category` - Application categories
- `Configuration` - User configurations
- `Pricing` - Pricing data
- `Service` - Service definitions
- `Location` - Server locations

### User Database

**Key Models:**
- `User` - User accounts
- `Account` - OAuth accounts
- `Session` - User sessions
- `VerificationToken` - Verification tokens

**User Model:**
```prisma
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  role          String?   @default("user")
  password      String?
  suspended     Boolean?  @default(false)
  verified      Boolean?  @default(false)
}
```

---

## License

Educational purposes only. Not for commercial use.

---

## Contact & Support

**Nodesail**
- Website: [https://nodesail.com](https://nodesail.com)
- Email: support@nodesail.com
- Support: [https://support.nodesail.com](https://support.nodesail.com)
- Community: [https://community.nodesail.com](https://community.nodesail.com)
- Address: Old Satkhira Road, Khulna, KH 9253, Bangladesh
- Phone: +880 1941-969139

---
