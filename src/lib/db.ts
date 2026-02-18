/**
 * Database adapter dispatcher.
 *
 * Set DATABASE_PROVIDER=sqlite in .env.local for local SQLite development.
 * Leave unset (or set to "postgres") to use Vercel Postgres.
 */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const impl: typeof import('./db-postgres') =
  process.env.DATABASE_PROVIDER === 'sqlite'
    ? require('./db-sqlite')
    : require('./db-postgres');

export const getPredictions      = impl.getPredictions;
export const getPredictionById   = impl.getPredictionById;
export const createPrediction    = impl.createPrediction;
export const updatePrediction    = impl.updatePrediction;
export const deletePrediction    = impl.deletePrediction;

export const getEvidenceForPrediction = impl.getEvidenceForPrediction;
export const createEvidence           = impl.createEvidence;
export const getRecentEvidence        = impl.getRecentEvidence;

export const getSummaries    = impl.getSummaries;
export const createSummary   = impl.createSummary;
export const getLatestSummary = impl.getLatestSummary;

export const createScanRun    = impl.createScanRun;
export const updateScanRun    = impl.updateScanRun;
export const getLatestScanRun = impl.getLatestScanRun;

export const initSchema       = impl.initSchema;
export const seedPredictions  = impl.seedPredictions;
