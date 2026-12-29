const PT_DYNAMIC = 2;
const PT_INTERP = 3;
const DT_NULL = 0;
const DT_STRTAB = 5;
const DT_RPATH = 15;
const DT_RUNPATH = 29;
const PT_LOAD = 1;

/** The loader and library search path an x86_64 ELF executable carries.
 * Reads the program headers and dynamic section, the parts the kernel and the
 * loader use; section headers can be absent or lie.
 * @param {Buffer} bytes
 * @returns {{ interpreter: string|null, rpath: string[], runpath: string[] }}
 */
export function elfLinkage(bytes) {
  if (
    bytes.length < 64 ||
    bytes.readUInt32BE(0) !== 0x7f454c46 ||
    bytes[4] !== 2 ||
    bytes[5] !== 1 ||
    bytes.readUInt16LE(18) !== 62
  )
    throw new Error('not an x86_64 ELF file');
  const number = (offset) => Number(bytes.readBigUInt64LE(offset));
  const text = (offset) => {
    const end = bytes.indexOf(0, offset);
    if (end < 0) throw new Error('unterminated ELF string');
    return bytes.toString('latin1', offset, end);
  };
  const table = number(32);
  const size = bytes.readUInt16LE(54);
  const headers = Array.from({ length: bytes.readUInt16LE(56) }, (_, i) => {
    const at = table + i * size;
    return {
      type: bytes.readUInt32LE(at),
      offset: number(at + 8),
      address: number(at + 16),
      length: number(at + 32),
    };
  });
  const interp = headers.find((h) => h.type === PT_INTERP);
  const dynamic = headers.find((h) => h.type === PT_DYNAMIC);
  const entries = [];
  for (let at = dynamic?.offset; at < dynamic?.offset + dynamic?.length;) {
    const tag = number(at);
    if (tag === DT_NULL) break;
    entries.push({ tag, value: number(at + 8) });
    at += 16;
  }
  const address = entries.find((e) => e.tag === DT_STRTAB)?.value;
  const segment = headers.find(
    (h) =>
      h.type === PT_LOAD &&
      address >= h.address &&
      address < h.address + h.length,
  );
  const strings = (tag) =>
    entries
      .filter((e) => e.tag === tag)
      .map((e) => {
        if (!segment) throw new Error('ELF string table unavailable');
        return text(address - segment.address + segment.offset + e.value);
      });
  return {
    interpreter: interp ? text(interp.offset) : null,
    rpath: strings(DT_RPATH),
    runpath: strings(DT_RUNPATH),
  };
}

/** Refuse a binary whose loader or search path is not exactly the installed
 * runner's. RUNPATH is refused too: `LD_LIBRARY_PATH` precedes it and it does
 * not cover the libraries of libraries.
 * @param {string} name
 * @param {Buffer} bytes
 * @param {{ loader: string, libraryPath: string }} expected
 */
export function assertRunnerLinkage(name, bytes, { loader, libraryPath }) {
  const { interpreter, rpath, runpath } = elfLinkage(bytes);
  if (interpreter !== loader)
    throw new Error(`${name} does not start on the installed loader`);
  if (rpath.length !== 1 || rpath[0] !== libraryPath || runpath.length)
    throw new Error(`${name} does not search only the installed libraries`);
}
