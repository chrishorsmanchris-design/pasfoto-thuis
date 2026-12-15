import { mkdir, readFile, readdir, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import type { SftpPrinterConfig } from "./types";

/** Het kleine stukje SFTP dat we nodig hebben. Eén verbinding per bestelling. */
export interface SftpTransport {
  put(remotePath: string, data: Buffer): Promise<void>;
  rename(from: string, to: string): Promise<void>;
  /** Grootte in bytes, of null als het bestand niet bestaat. */
  size(remotePath: string): Promise<number | null>;
  get(remotePath: string): Promise<Buffer>;
  list(remoteDir: string): Promise<string[]>;
  close(): Promise<void>;
}

export type TransportFactory = (cfg: SftpPrinterConfig) => Promise<SftpTransport>;

const posix = (...p: string[]) => path.posix.join(...p);

/** Echte SFTP-verbinding (ssh2-sftp-client). De hostsleutel wordt vastgepind; zonder vingerafdruk weigeren we te verbinden. */
export const connectSftp: TransportFactory = async (cfg) => {
  const c = cfg.connection;
  if (c.dryRunDir) return new LocalDirTransport(c.dryRunDir);
  if (!c.hostKeyFingerprint) throw new Error(`${cfg.id}: hostKeyFingerprint ontbreekt; we verbinden niet zonder gepinde hostsleutel`);
  const password = c.passwordEnv ? process.env[c.passwordEnv] : undefined;
  const privateKey = c.privateKeyEnv ? process.env[c.privateKeyEnv] : undefined;
  if (!password && !privateKey) throw new Error(`${cfg.id}: geen wachtwoord of sleutel in omgevingsvariabele`);

  const { createHash } = await import("node:crypto");
  const { default: Client } = await import("ssh2-sftp-client");
  const client = new Client();
  const expected = c.hostKeyFingerprint.replace(/^SHA256:/, "").replace(/=+$/, "");
  await client.connect({
    host: c.host,
    port: c.port ?? 22,
    username: c.username,
    password,
    privateKey,
    readyTimeout: 15_000,
    hostHash: "sha256",
    hostVerifier: (key: Buffer | string) => {
      const raw = typeof key === "string" ? Buffer.from(key, "hex") : key;
      const got = (typeof key === "string" && /^[0-9a-f]{64}$/i.test(key)
        ? Buffer.from(key, "hex")
        : createHash("sha256").update(raw).digest()
      )
        .toString("base64")
        .replace(/=+$/, "");
      return got === expected;
    },
  });
  return {
    async put(remotePath, data) {
      await client.put(data, remotePath);
    },
    async rename(from, to) {
      await client.rename(from, to);
    },
    async size(remotePath) {
      try {
        const s = await client.stat(remotePath);
        return s.size;
      } catch {
        return null;
      }
    },
    async get(remotePath) {
      return (await client.get(remotePath)) as Buffer;
    },
    async list(remoteDir) {
      return (await client.list(remoteDir)).map((e) => e.name);
    },
    async close() {
      await client.end();
    },
  };
};

/** Schrijft naar een lokale map: om manifesten te bekijken zonder een echte verbinding. */
export class LocalDirTransport implements SftpTransport {
  constructor(private root: string) {}
  private abs(p: string) {
    const full = path.resolve(this.root, "." + posix("/", p));
    if (!full.startsWith(path.resolve(this.root))) throw new Error("Pad buiten de proefmap");
    return full;
  }
  async put(p: string, data: Buffer) {
    await mkdir(path.dirname(this.abs(p)), { recursive: true });
    await writeFile(this.abs(p), data);
  }
  async rename(from: string, to: string) {
    await rename(this.abs(from), this.abs(to));
  }
  async size(p: string) {
    try {
      return (await stat(this.abs(p))).size;
    } catch {
      return null;
    }
  }
  async get(p: string) {
    return readFile(this.abs(p));
  }
  async list(dir: string) {
    try {
      return await readdir(this.abs(dir));
    } catch {
      return [];
    }
  }
  async close() {}
}

/**
 * Nagemaakte drukker voor tests: bewaart alles in het geheugen en kan fouten op commando geven.
 * `failures` is het aantal keren dat de volgende bewerking(en) falen voordat het weer lukt.
 */
export class MockSftpServer implements SftpTransport {
  files = new Map<string, Buffer>();
  connects = 0;
  /** Bewerking waarop gefaald wordt: bijv. "put", of "put:.csv.tmp" (alleen paden die daarop eindigen). */
  failOn: { op: string; suffix?: string; times: number; message?: string } | null = null;
  /** Laat de bestandsgrootte afwijken, om een afgebroken upload na te bootsen. */
  truncateTo: number | null = null;

  private maybeFail(op: string, p: string) {
    const f = this.failOn;
    if (f && f.times > 0 && f.op === op && (!f.suffix || p.endsWith(f.suffix))) {
      f.times--;
      throw new Error(f.message ?? `mock ${op} mislukt`);
    }
  }
  async put(p: string, data: Buffer) {
    this.maybeFail("put", p);
    this.files.set(p, this.truncateTo != null ? data.subarray(0, this.truncateTo) : data);
  }
  async rename(from: string, to: string) {
    this.maybeFail("rename", to);
    const d = this.files.get(from);
    if (!d) throw new Error(`mock: ${from} bestaat niet`);
    this.files.delete(from);
    this.files.set(to, d);
  }
  async size(p: string) {
    return this.files.get(p)?.length ?? null;
  }
  async get(p: string) {
    const d = this.files.get(p);
    if (!d) throw new Error(`mock: ${p} bestaat niet`);
    return d;
  }
  async list(dir: string) {
    const prefix = posix(dir, "/");
    return [...this.files.keys()].filter((k) => k.startsWith(prefix) && !k.slice(prefix.length).includes("/")).map((k) => k.slice(prefix.length));
  }
  async close() {}
  /** Test-hulp: voeg een bestand toe zoals de drukker dat zou doen (bijv. een statusfeed). */
  drop(p: string, text: string) {
    this.files.set(p, Buffer.from(text));
  }
}
