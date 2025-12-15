import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { logger } from './utils/logger';

export const app = express();

// Security Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", 'data:', 'https:'],
        }
    }
}));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5, // 5 login attempts per 15 minutes
    skipSuccessfulRequests: true,
});

app.use('/api/', limiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Body Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// CORS
app.use(cors({
    origin: config.corsOrigin,
    credentials: true
}));

// Logging
app.use(morgan('dev'));

// Health Check
app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Smart Usine API v2 Running',
        timestamp: new Date().toISOString()
    });
});

app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// Import Routes
import authRoutes from './api/auth/auth.routes';
import lightingRoutes from './api/lighting/lighting.routes';
import productionRoutes from './api/production/production.routes';
import energyRoutes from './api/energy/energy.routes';
import alarmRoutes from './api/alarms/alarms.routes';

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/lighting', lightingRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/energy', energyRoutes);
app.use('/api/alarms', alarmRoutes);

// Error Handling
app.use(notFoundHandler);
app.use(errorHandler);
