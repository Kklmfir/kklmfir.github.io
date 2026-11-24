// Vercel Web Analytics initialization
// This file loads and initializes Vercel Analytics using the modern @vercel/analytics package

// Import the inject function from the installed package
import { inject } from './node_modules/@vercel/analytics/dist/index.mjs';

// Initialize analytics
inject();
