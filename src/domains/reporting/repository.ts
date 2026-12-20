import { randomBytes } from 'node:crypto';
import { Pool } from 'pg';
import type { CostOptimizationSummary } from '@/domains/cost-engine';
import {
  stripLeadPii,
  type LeadCaptureInput,
  type PublicReport,
  type StoredReport,
} from './types';

const globalForReporting = globalThis as unknown as {
  __meterlinePgPool?: Pool;
  __meterlinePgInitialized?: boolean;
  __meterlineMemoryReports?: Map<string, StoredReport>;
};

function getMemoryStore(): Map<string, StoredReport> {
  if (!globalForReporting.__meterlineMemoryReports) {
    globalForReporting.__meterlineMemoryReports = new Map();
  }
  return globalForReporting.__meterlineMemoryReports;
}

function getPool(): Pool | null {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;

  if (!globalForReporting.__meterlinePgPool) {
    const parsed = new URL(url);
    const isLocal =
      parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    globalForReporting.__meterlinePgPool = new Pool({
      host: parsed.hostname,
      port: parsed.port ? Number(parsed.port) : 5432,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, '') || 'postgres',
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 5,
    });
  }
  return globalForReporting.__meterlinePgPool;
}

async function ensureTable(pool: Pool): Promise<void> {
  if (globalForReporting.__meterlinePgInitialized) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS meterline_reports (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      summary_json JSONB NOT NULL,
      lead_json JSONB
    );
  `);
  globalForReporting.__meterlinePgInitialized = true;
}

export async function saveReport(input: {
  summary: CostOptimizationSummary;
  lead?: LeadCaptureInput;
}): Promise<{ report: PublicReport; storageBackend: 'postgres' | 'memory' }> {
  const id = `rep_${randomBytes(5).toString('hex')}`;
  const createdAt = new Date().toISOString();
  const stored: StoredReport = {
    id,
    createdAt,
    summary: input.summary,
    lead: input.lead,
  };

  const pool = getPool();
  if (pool) {
    await ensureTable(pool);
    await pool.query(
      `INSERT INTO meterline_reports (id, created_at, summary_json, lead_json)
       VALUES ($1, $2, $3::jsonb, $4::jsonb)`,
      [
        stored.id,
        stored.createdAt,
        JSON.stringify(stored.summary),
        stored.lead ? JSON.stringify(stored.lead) : null,
      ],
    );
    return { report: stripLeadPii(stored), storageBackend: 'postgres' };
  }

  getMemoryStore().set(id, stored);
  return { report: stripLeadPii(stored), storageBackend: 'memory' };
}

export async function getPublicReportById(id: string): Promise<PublicReport | null> {
  if (!/^rep_[a-f0-9]{10}$/.test(id)) {
    return null;
  }

  const pool = getPool();
  if (pool) {
    await ensureTable(pool);
    const res = await pool.query<{
      id: string;
      created_at: Date | string;
      summary_json: CostOptimizationSummary;
      lead_json: LeadCaptureInput | null;
    }>(
      `SELECT id, created_at, summary_json, lead_json
       FROM meterline_reports
       WHERE id = $1
       LIMIT 1`,
      [id],
    );

    const row = res.rows[0];
    if (!row) return null;

    return stripLeadPii({
      id: row.id,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
      summary: row.summary_json,
      lead: row.lead_json ?? undefined,
    });
  }

  const mem = getMemoryStore().get(id);
  return mem ? stripLeadPii(mem) : null;
}
