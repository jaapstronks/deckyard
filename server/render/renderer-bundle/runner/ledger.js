import {
  openSync,
  closeSync,
  writeFileSync,
  fsyncSync,
  renameSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import path from 'node:path';
import { PATHS, trustedPath, isInternalId } from './paths.js';

const NEXT = `${PATHS.register}.next`;

/** Persist-before-ack, including the parent rename. A write failure closes
 * readiness and never starts a producer. This module has no recovery defaults. */
export function saveLedger(ledger) {
  const fd = openSync(NEXT, 'wx', 0o600);
  try {
    writeFileSync(fd, `${JSON.stringify(ledger)}\n`);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  renameSync(NEXT, PATHS.register);
  const parent = openSync(path.dirname(PATHS.register), 'r');
  try {
    fsyncSync(parent);
  } finally {
    closeSync(parent);
  }
}

/** Missing/corrupt registration is an operator fault, never an empty registry.
 * A supervisor stopped between writing and renaming leaves `.next` behind.
 * Nothing was acknowledged on it, so once the register itself is proven valid
 * it is dropped; kept, it would refuse every later start. */
export function loadLedger(installation) {
  trustedPath(PATHS.register, 0o600);
  const v = JSON.parse(readFileSync(PATHS.register, 'utf8'));
  if (
    v.schema !== 'deckyard.renderer-runner.ledger/1' ||
    v.installation !== installation ||
    !Array.isArray(v.jobs) ||
    !Object.hasOwn(v, 'instance') ||
    !isInternalId(v.generation)
  )
    throw new Error('runner ledger invalid');
  const phases = [
    'RESERVED',
    'PREPARING',
    'RUNNING',
    'TERMINATING',
    'PRODUCERS_STOPPED',
    'CLEANING',
    'CLEANED',
  ];
  if (
    v.instance !== null &&
    (!isInternalId(v.instance.id) ||
      !isInternalId(v.instance.invocation) ||
      v.instance.cgroup !== '/system.slice/deckyard-render-broker.service' ||
      typeof v.instance.healthReady !== 'boolean')
  )
    throw new Error('runner instance invalid');
  const seen = new Set();
  for (const job of v.jobs) {
    if (
      !isInternalId(job.id) ||
      seen.has(job.id) ||
      !phases.includes(job.phase) ||
      !isInternalId(job.instance) ||
      !isInternalId(job.generation) ||
      !Number.isFinite(job.reservedAt) ||
      job.reservedAt < 0 ||
      typeof job.cancelled !== 'boolean' ||
      typeof job.preflight !== 'boolean'
    )
      throw new Error('runner ledger invalid');
    seen.add(job.id);
  }
  rmSync(NEXT, { force: true });
  return v;
}

/** Cancellation also wins after normal QUIESCENT entered TERMINATING. Preserve
 * its first cleanup deadline and never move a terminal phase backwards. */
export function revokeRecord(job, code, monotonicTime) {
  if (!job || job.phase === 'CLEANED' || job.cancelled) return false;
  job.code = code;
  job.cancelled = true;
  job.revokedAt ??= monotonicTime;
  if (['RESERVED', 'PREPARING', 'RUNNING'].includes(job.phase))
    job.phase = 'TERMINATING';
  return true;
}

/** Startup compaction after reconciliation proved every CLEANED record's
 * objects absent and every old producer stopped. Those tombstones belong to a
 * previous generation and are dropped; any other record is kept. The register
 * then grows with the jobs of one generation, not with every finished job. */
export function compactLedger(ledger) {
  const before = ledger.jobs.length;
  ledger.jobs = ledger.jobs.filter((job) => job.phase !== 'CLEANED');
  return before - ledger.jobs.length;
}
