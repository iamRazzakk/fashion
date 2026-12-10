import { CorsOptions } from 'cors';

// Frontends allowed to call this API (kept in code on purpose, not in .env)
export const allowedOrigins: string[] = [
    // Production
    'http://162.4.35.65:3006', // bandor_dashboard
    'http://162.4.35.65:3005', // admin dashboard

    // Local development
    'http://localhost:3000',
    'http://localhost:3006',
    'http://localhost:3005',
];

export const corsOptions: CorsOptions = {
    origin: allowedOrigins,
    credentials: true,
};
