import { randomBytes } from 'node:crypto';
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  existsSync,
  rmdirSync,
  rmSync,
  unlinkSync,
  chmodSync,
  closeSync,
} from 'node:fs';
import { execFileSync } from 'node:child_process';
import {
  loadInstallation,
  loadControl,
  PATHS,
  trustedPath,
  SUPERVISOR_CGROUP,
  assertInstalledRuntime,
} from './paths.js';
import {
  loadLedger,
  saveLedger,
  revokeRecord,
  compactLedger,
} from './ledger.js';
import { lifecycleChannel, lifecycleServer } from './channel.js';
import {
  brokerProperties,
  brokerLaunchState,
  brokerPeerRefusal,
  supervisorProperties,
  assertProducerPolicy,
  startBrokerService,
  stopBrokerService,
} from './service-policy.js';
import { brokerLauncher } from './broker-launch.js';
import {
  populated,
  kill,
  groupsBelow,
  limits,
  noMounts,
} from './containment.js';

const CG = '/sys/fs/cgroup';
const now = () => performance.now();
const id = () => randomBytes(16).toString('hex');
const pause = () => new Promise((resolve) => setTimeout(resolve, 25));
const log = (job, phase, detail = {}) =>
  process.stdout.write(
    `${JSON.stringify({ jobId: job?.id ?? null, phase, ...detail })}\n`,
  );
/** Independent owner of the only slot. All mutation messages are serialized on
 * this loop; every active phase has one irreversible path to CLEANED. */
export async function startSupervisor() {
  const config = loadInstallation(),
    native = loadControl();
  native.assertProducerIo();
  assertInstalledRuntime();
  const ledger = loadLedger(config.installation);
  const own = readFileSync('/proc/self/cgroup', 'utf8').trim().split('::')[1];
  if (own !== `${SUPERVISOR_CGROUP}/manager`)
    throw new Error('supervisor containment unavailable');
  const delegated = `${CG}${own.slice(0, -'/manager'.length)}`;
  writeFileSync(`${delegated}/cgroup.subtree_control`, '+cpu +memory +pids');
  // Keep the monitor's memory budget separate from the delegated guest/helper
  // budgets. Their combined maxima stay below the parent unit's 1 GiB ceiling.
  writeFileSync(`${CG}${own}/memory.max`, '268435456');
  writeFileSync(`${CG}${own}/pids.max`, '64');
  for (const kind of ['jobs', 'helpers']) {
    if (!existsSync(`${delegated}/${kind}`)) mkdirSync(`${delegated}/${kind}`);
    writeFileSync(
      `${delegated}/${kind}/cgroup.subtree_control`,
      '+cpu +memory +pids',
    );
  }
  const usedIds = new Set(ledger.jobs.map((job) => job.id));
  function newJobId() {
    for (let attempt = 0; attempt < 4; attempt++) {
      const next = id();
      if (!usedIds.has(next)) {
        usedIds.add(next);
        return next;
      }
    }
    throw new Error('reservation id unavailable');
  }
  const stuck = new Set(),
    blocked = new Set();
  let ready = false,
    active = null,
    instance = null,
    cleaning = false,
    channel = null,
    retiring = false;
  const launcher = brokerLauncher({
    start: startBrokerService,
    stopUnit: stopBrokerService,
    state: brokerLaunchState,
    busy: () => Boolean(instance) || retiring,
    log: (name, detail) => log(null, name, detail),
  });
  function persist() {
    saveLedger(ledger);
  }
  function phase(job, next) {
    job.phase = next;
    persist();
    log(job, next);
  }
  function binding(message) {
    return (
      instance &&
      message.instance === instance.id &&
      message.generation === ledger.generation
    );
  }
  function roots(job) {
    return [`${delegated}/jobs/${job.id}`, `${delegated}/helpers/${job.id}`];
  }
  function revoke(job, code = 'job_cancelled') {
    ready = false;
    if (revokeRecord(job, code, now())) {
      persist();
      log(job, job.phase);
    }
  }
  function stopInstance() {
    if (ledger.instance?.cgroup) kill(`${CG}${ledger.instance.cgroup}`);
    for (const j of ledger.jobs.filter((j) => j.phase !== 'CLEANED'))
      for (const p of roots(j)) kill(p);
  }
  async function retireInstance(restart = instance?.healthReady === true) {
    if (retiring || launcher.stopped) return;
    retiring = true;
    ready = false;
    const retired = instance;
    try {
      stopInstance();
      while (
        (ledger.instance?.cgroup &&
          populated(`${CG}${ledger.instance.cgroup}`)) ||
        (retired && !native.exited(retired.pidfd))
      )
        await pause();
      // End the old binding before closing its socket: its close callback and
      // any late completion cannot cancel or authorize the replacement.
      instance = null;
      const previous = channel;
      channel = null;
      ledger.instance = null;
      persist();
      previous?.close();
      if (retired) closeSync(retired.pidfd);
      launcher.retired(restart);
    } catch {
      // A retirement already running when systemd stops the supervisor is cut
      // short by the stop itself; that is not an operator signal.
      launcher.alarm('instance_retirement_blocked');
    } finally {
      retiring = false;
    }
  }
  async function stopped(job, normal) {
    if (!normal) stopInstance();
    const all = roots(job);
    if (!normal && ledger.instance?.cgroup)
      all.push(`${CG}${ledger.instance.cgroup}`);
    if (
      all.some(populated) ||
      (!normal && instance && !native.exited(instance.pidfd))
    )
      return false;
    return true;
  }
  function cleanupObjects(job) {
    const runtimeObject = `${PATHS.runtime}/${job.id}`;
    if (existsSync(`${runtimeObject}/${job.id}`))
      execFileSync(
        `${PATHS.install}/crun`,
        [
          '--root',
          runtimeObject,
          '--cgroup-manager',
          'cgroupfs',
          'delete',
          '--force',
          job.id,
        ],
        { stdio: 'ignore', timeout: 1000, env: {} },
      );
    const staging = `${PATHS.jobs}/${job.id}`;
    if (!noMounts(staging) || !noMounts(runtimeObject))
      throw new Error('cleanup mount remains');
    rmSync(staging, { recursive: true, force: true });
    rmSync(runtimeObject, { recursive: true, force: true });
    if (existsSync(runtimeObject) || existsSync(staging))
      throw new Error('cleanup object remains');
    for (const p of roots(job)) {
      if (populated(p)) throw new Error('producer remains');
      for (const nested of groupsBelow(p)) rmdirSync(nested);
      if (existsSync(p)) rmdirSync(p);
    }
  }
  async function clean(job, normal = false) {
    if (cleaning) return;
    cleaning = true;
    try {
      normal = normal && !job.cancelled;
      if (!(await stopped(job, normal))) return;
      if (job.phase === 'TERMINATING') phase(job, 'PRODUCERS_STOPPED');
      if (job.phase === 'PRODUCERS_STOPPED') phase(job, 'CLEANING');
      cleanupObjects(job);
      if (
        normal &&
        (now() >= job.revokedAt + 5000 || now() >= job.reservedAt + 30000)
      ) {
        job.cancelled = true;
        persist();
        stopInstance();
        return;
      }
      if (normal && !job.cancelled && job.preflight) {
        instance.healthReady = true;
        ledger.instance.healthReady = true;
      }
      phase(job, 'CLEANED');
      active = null;
      if (
        normal &&
        !job.cancelled &&
        instance &&
        !native.exited(instance.pidfd)
      ) {
        ready = true;
        channel.send({
          op: 'cleaned',
          job: job.id,
          instance: instance.id,
          generation: ledger.generation,
        });
      } else {
        ready = false;
        // A failed instance is never reused. Restart reconciliation alone can
        // register a replacement, including when there was no active guest.
        retireInstance();
      }
    } catch {
      ready = false;
      if (job.phase === 'CLEANED') retireInstance();
      else revoke(job, 'sandbox_unavailable');
      if (!blocked.has(job.id)) {
        blocked.add(job.id);
        log(job, 'cleanup_blocked');
      }
    } finally {
      cleaning = false;
    }
  }
  // No new registration or autonomous broker launch can pass this barrier.
  // The fixed service cgroup covers stopped brokers even after pidfd loss on
  // supervisor restart. Kill+populated=0 includes every thread and descendant.
  const props = brokerProperties();
  assertProducerPolicy(props);
  assertProducerPolicy(supervisorProperties());
  if (
    props.Restart !== 'no' ||
    props.RestartForceExitStatus ||
    props.TriggeredBy ||
    props.DropInPaths ||
    props.FragmentPath !== '/etc/systemd/system/deckyard-render-broker.service'
  )
    throw new Error('broker activation policy changed');
  trustedPath(props.FragmentPath, 0o644);
  ready = false;
  for (const job of ledger.jobs.filter((j) => j.phase !== 'CLEANED')) {
    job.cancelled = true;
    job.phase = 'TERMINATING';
    job.revokedAt = now();
  }
  persist();
  if (props.ControlGroup) kill(`${CG}${props.ControlGroup}`);
  stopInstance();
  const start = now();
  let reported = false;
  while (
    (props.ControlGroup && populated(`${CG}${props.ControlGroup}`)) ||
    ledger.jobs.some((j) => j.phase !== 'CLEANED' && roots(j).some(populated))
  ) {
    if (!reported && now() - start > 5000) {
      reported = true;
      log(null, 'reconciliation_not_ready');
    }
    await pause();
  }
  const known = new Set(ledger.jobs.map((j) => j.id));
  for (const directory of [
    PATHS.jobs,
    PATHS.runtime,
    `${delegated}/jobs`,
    `${delegated}/helpers`,
  ]) {
    for (const name of readdirSync(directory, { withFileTypes: true })) {
      if (directory.startsWith(CG) && !name.isDirectory()) continue;
      if (!known.has(name.name)) throw new Error('unexplained runner object');
    }
  }
  for (const job of ledger.jobs) {
    if (job.phase !== 'CLEANED') {
      phase(job, 'PRODUCERS_STOPPED');
      phase(job, 'CLEANING');
      cleanupObjects(job);
      phase(job, 'CLEANED');
    } else {
      for (const p of [
        PATHS.jobs,
        PATHS.runtime,
        `${delegated}/jobs`,
        `${delegated}/helpers`,
      ]) {
        if (existsSync(`${p}/${job.id}`))
          throw new Error('object after CLEANED');
      }
    }
  }
  if (compactLedger(ledger)) log(null, 'ledger_compacted');
  ledger.generation = id();
  ledger.instance = null;
  persist();
  if (existsSync(PATHS.supervisor)) {
    if (!trustedPath(PATHS.supervisor).isSocket())
      throw new Error('invalid lifecycle socket');
    unlinkSync(PATHS.supervisor);
  }
  // Admits the broker unit's main process as the one lifecycle peer. The unit
  // query is asynchronous: under boot load it may take seconds, and a refusal
  // names the failed condition (pid and unit only, no other peer data).
  async function admit(socket) {
    let peer, condition;
    try {
      peer = native.peer(socket._handle.fd);
      const asked = now();
      let current = null;
      try {
        current = await brokerLaunchState();
      } catch {
        condition = 'unit_state';
      }
      const propertiesMs = Math.round(now() - asked);
      if (!condition) {
        let procCgroup;
        try {
          procCgroup = readFileSync(`/proc/${peer.pid}/cgroup`, 'utf8').trim();
        } catch {
          // The peer is gone; brokerPeerRefusal names it `proc_cgroup`.
          procCgroup = null;
        }
        condition =
          (socket.destroyed && 'peer_closed') ||
          ((retiring || launcher.stopped) && 'retiring') ||
          brokerPeerRefusal(
            peer,
            current,
            procCgroup,
            native.exited(peer.pidfd),
            Boolean(instance),
          );
      }
      if (condition) {
        log(null, 'broker_peer_refused', {
          condition,
          pid: peer.pid,
          unit: 'deckyard-render-broker.service',
          propertiesMs,
        });
        throw new Error('invalid broker peer');
      }
      instance = {
        id: id(),
        invocation: current.InvocationID,
        cgroup: current.ControlGroup,
        pidfd: peer.pidfd,
        healthReady: false,
      };
      ledger.instance = {
        id: instance.id,
        invocation: instance.invocation,
        cgroup: instance.cgroup,
        healthReady: false,
      };
      persist();
      const owner = instance;
      channel = lifecycleChannel(
        socket,
        (message) => {
          if (!binding(message)) throw new Error('stale lifecycle');
          const keys = Object.keys(message).sort().join(',');
          if (
            keys !==
            [
              'op',
              'seq',
              'instance',
              'generation',
              ...(message.op === 'reserve' ? [] : ['job']),
            ]
              .sort()
              .join(',')
          )
            throw new Error('invalid lifecycle shape');
          if (message.op === 'reserve') {
            if (!ready || active) throw new Error('slot unavailable');
            // No job exists yet. This process cannot unload a host library,
            // so it ends; systemd starts a fresh one, which reconciles.
            try {
              assertInstalledRuntime();
            } catch (error) {
              log(null, 'runtime_refused', { reason: error.message });
              process.exit(1);
            }
            const job = {
              id: newJobId(),
              instance: instance.id,
              generation: ledger.generation,
              phase: 'RESERVED',
              reservedAt: now(),
              cancelled: false,
              preflight: !instance.healthReady,
            };
            ledger.jobs.push(job);
            active = job;
            persist();
            limits(`${delegated}/jobs/${job.id}`, 536870912, 64);
            limits(`${delegated}/helpers/${job.id}`, 134217728, 32);
            phase(job, 'PREPARING');
            channel.send({
              op: 'reserved',
              job: job.id,
              instance: instance.id,
              generation: ledger.generation,
            });
          } else {
            if (
              !active ||
              active.id !== message.job ||
              active.phase === 'CLEANED'
            )
              throw new Error('invalid active job');
            if (
              message.op === 'running' &&
              active.phase === 'PREPARING' &&
              now() < active.reservedAt + 10000
            ) {
              phase(active, 'RUNNING');
              channel.send({
                op: 'running',
                job: active.id,
                instance: instance.id,
                generation: ledger.generation,
              });
            } else if (
              message.op === 'quiescent' &&
              active.phase === 'RUNNING' &&
              now() < active.reservedAt + 30000 &&
              roots(active).every((p) => !populated(p))
            ) {
              active.revokedAt = now();
              phase(active, 'TERMINATING');
              clean(active, true);
            } else if (message.op === 'cancel') revoke(active);
            else throw new Error('invalid lifecycle phase');
          }
        },
        () => {
          if (instance !== owner) return;
          ready = false;
          if (active) revoke(active);
          else {
            stopInstance();
            retireInstance();
          }
        },
      );
      ready = true;
      channel.send({
        op: 'registered',
        instance: instance.id,
        generation: ledger.generation,
      });
      launcher.registered();
      log(null, 'broker_registered', { pid: peer.pid, propertiesMs });
    } catch {
      if (!condition)
        log(null, 'broker_peer_refused', {
          condition: peer ? 'registration' : 'peer_credentials',
          ...(peer ? { pid: peer.pid } : {}),
          unit: 'deckyard-render-broker.service',
        });
      // Registration failed after the instance was bound: unbind it before
      // the socket closes, so no half instance is left for the ticker to
      // retire without a successor, and launch the next broker.
      const half = Boolean(peer) && instance?.pidfd === peer.pidfd;
      if (half) {
        ready = false;
        instance = null;
        channel = null;
        ledger.instance = null;
      }
      socket.destroy();
      if (peer) closeSync(peer.pidfd);
      if (half) launcher.launch();
    }
  }
  const server = lifecycleServer(admit, (name) => log(null, name));
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(PATHS.supervisor, resolve);
  });
  chmodSync(PATHS.supervisor, 0o600);
  const ticker = setInterval(() => {
    try {
      if (instance && native.exited(instance.pidfd)) {
        ready = false;
        if (active) revoke(active);
        else retireInstance();
      }
      if (!active) return;
      if (active.phase === 'PREPARING' && now() >= active.reservedAt + 10000)
        revoke(active, 'job_timeout');
      if (
        ['PREPARING', 'RUNNING'].includes(active.phase) &&
        now() >= active.reservedAt + 30000
      )
        revoke(active, 'job_timeout');
      if (
        ['TERMINATING', 'PRODUCERS_STOPPED', 'CLEANING'].includes(
          active.phase,
        ) &&
        !cleaning
      ) {
        if (now() >= active.revokedAt + 5000) {
          ready = false;
          // Reported once per job; the slot stays occupied until real rest.
          if (!stuck.has(active.id)) {
            stuck.add(active.id);
            log(active, 'cleanup_not_ready');
          }
        }
        clean(active);
      }
    } catch {
      ready = false;
      log(active, 'supervisor_not_ready');
    }
  }, 50);
  process.once('SIGTERM', async () => {
    ready = false;
    // No retirement, registration or broker job from here on: the stopped
    // launcher gates all three, and the channel loss below is ours.
    launcher.stop();
    clearInterval(ticker);
    if (active) revoke(active);
    // When an operator stops both units, systemd has signalled the broker too:
    // give it a moment to end with its own exit 0 before the cgroup kill. No
    // stop is requested here, so a supervisor restart never waits on a broker
    // stop job; a broker still alive after the wait is killed as before.
    const until = now() + 500;
    while (instance && !native.exited(instance.pidfd) && now() < until)
      await pause();
    stopInstance();
    server.close();
    // An operator stop is not a failure: the unit ends `inactive`, not `failed`.
    process.exit(0);
  });
  // The only launcher. systemd's broker Restart is off; new brokers still wait
  // for registration, and one that ends before it registers is launched again
  // with a bounded backoff. This is after reconciliation and socket setup.
  log(null, 'reconciled');
  launcher.launch();
}
