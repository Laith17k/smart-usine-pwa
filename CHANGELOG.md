# Changelog

All notable changes to the Smart Usine PWA project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2024-01-15

### Added

#### Backend Enhancements
- **Error Handling System**
  - Custom `AppError` class for operational errors
  - Global error handling middleware
  - Automatic Zod validation error formatting
  - JWT error handling
  - 404 handler for unknown routes
  - Async handler utility for cleaner async routes

- **Logging System**
  - Professional logger with multiple log levels (ERROR, WARN, INFO, DEBUG)
  - Structured logging with metadata support
  - Automatic timestamps
  - Environment-aware logging (DEBUG only in development)

- **Database Layer**
  - In-memory database implementation
  - User management (CRUD operations)
  - Email verification codes storage
  - Alarm logs with filtering
  - Energy readings with automatic cleanup
  - Automatic cleanup of expired data

- **Arduino Integration**
  - SerialPort service for hardware communication
  - Bidirectional JSON communication protocol
  - Automatic fallback to simulation mode
  - Reconnection handling
  - Sensor data callbacks
  - Support for lights, motors, and sensors
  - Complete Arduino sketch with examples

- **Security Enhancements**
  - Rate limiting (100 req/15min global, 5 req/15min for auth)
  - Enhanced Helmet configuration with CSP
  - Request size limits (10MB)
  - Credentials support in CORS
  - Input validation with Zod

- **Server Improvements**
  - Graceful shutdown handling (SIGTERM, SIGINT)
  - Async service initialization
  - Improved startup logging
  - Arduino → WebSocket event bridging
  - Health check endpoint

#### Frontend Enhancements
- **Error Boundary**
  - React error boundary component
  - Elegant fallback UI
  - Development mode error details
  - Try again and Go Home actions
  - Dark mode support

- **PWA Configuration**
  - Enhanced workbox configuration
  - Runtime caching strategies (NetworkFirst for API, CacheFirst for images)
  - Better offline support
  - Optimized build with code splitting
  - Complete manifest with screenshots
  - Development PWA support

#### Documentation
- **Comprehensive README**
  - Project overview and features
  - Architecture explanation
  - Installation instructions
  - Configuration guide
  - API documentation overview
  - Development guidelines
  - Deployment instructions

- **Installation Guide** (`docs/INSTALLATION.md`)
  - Step-by-step installation
  - Detailed configuration
  - Troubleshooting section
  - Common errors and solutions

- **API Documentation** (`docs/API.md`)
  - All REST endpoints documented
  - WebSocket events reference
  - Request/response examples
  - Error codes
  - cURL examples
  - Rate limiting info

- **Enhancements Summary** (`docs/ENHANCEMENTS.md`)
  - Detailed description of all improvements
  - Benefits of each enhancement
  - Migration guide
  - Future recommendations

- **Quick Start Guide** (`QUICKSTART.md`)
  - 5-minute setup guide
  - First account creation
  - Available features overview

- **Arduino Documentation** (`docs/arduino-sketch.ino`)
  - Complete Arduino sketch
  - Commented code
  - Hardware setup instructions
  - Communication protocol

#### Configuration
- Environment file templates (`.env.example`)
  - Backend configuration template
  - Frontend configuration template
  - Detailed comments
  - All necessary variables

### Changed

- **server/src/app.ts**
  - Added rate limiting middleware
  - Enhanced Helmet security headers
  - Added request size limits
  - Improved CORS configuration
  - Added health check endpoint
  - Integrated error handling middleware

- **server/src/index.ts**
  - Async service initialization
  - Arduino service integration
  - Graceful shutdown handlers
  - Improved logging
  - Better startup messages

- **frontend/vite.config.ts**
  - Enhanced PWA workbox config
  - Runtime caching strategies
  - Code splitting optimization
  - Better build configuration
  - Dev server improvements

### Fixed

- Build errors in TypeScript compilation
- Missing type definitions for optional modules
- WebSocket event method naming
- Unused variable warnings
- CORS configuration issues
- Error handling consistency

### Technical Details

**New Files Added:**
```
server/src/
├── middleware/
│   ├── error.middleware.ts
│   └── validation.middleware.ts
├── utils/
│   └── logger.ts
├── config/
│   └── database.ts
├── services/
│   └── arduino.service.ts
└── types/
    └── serialport.d.ts

frontend/src/
└── components/shared/
    └── ErrorBoundary.tsx

docs/
├── INSTALLATION.md
├── API.md
├── ENHANCEMENTS.md
└── arduino-sketch.ino

Root:
├── README.md (rewritten)
├── QUICKSTART.md
├── CHANGELOG.md (this file)
├── server/.env.example
└── frontend/.env.example
```

**Dependencies:**
- No new required dependencies
- Optional: `serialport` and `@serialport/parser-readline` for Arduino

**Breaking Changes:**
- None - all changes are backward compatible

**Migration Guide:**
1. Pull latest changes
2. Run `npm run install:all`
3. Copy `.env.example` files to `.env`
4. Configure environment variables
5. Run `npm run dev`

### Security

- Implemented rate limiting to prevent abuse
- Enhanced security headers with Helmet
- Input validation on all routes
- JWT token validation improvements
- CORS properly configured
- Request size limits to prevent DoS

### Performance

- Code splitting in frontend build
- Optimized PWA caching strategies
- Reduced bundle sizes
- Better build optimization
- Lazy loading support

### Developer Experience

- Comprehensive documentation
- Clear error messages
- Better logging
- Type safety improvements
- Development PWA support
- Hot reload for both frontend and backend

---

## [1.0.0] - Previous Version

Initial release with:
- React frontend with TypeScript
- Node.js backend
- DALI lighting simulation
- KNX support with ETS export
- Production monitoring
- Energy tracking
- Alarm management
- MQTT integration
- WebSocket real-time updates

---

## Upcoming Features

See `docs/ENHANCEMENTS.md` for planned improvements:
- Unit and E2E tests
- CI/CD pipeline
- PostgreSQL database
- Redis for sessions
- Docker support
- Monitoring and analytics
- Mobile app

---

**Full Changelog**: v1.0.0...v2.0.0
