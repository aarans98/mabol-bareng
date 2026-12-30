/* A zip of uncompressed files, which is all an .xlsx needs. */
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const LOCAL_HEADER = 30;

function checksum(data) {
  let crc = ~0;
  for (const byte of data) crc = CRC_TABLE[(crc ^ byte) & 255] ^ (crc >>> 8);
  return ~crc >>> 0;
}

/** Little-endian bytes from [value, byte count] pairs. */
function bytes(fields) {
  const out = [];
  for (const [value, count] of fields) {
    for (let i = 0; i < count; i++) out.push((value >>> (8 * i)) & 255);
  }
  return new Uint8Array(out);
}

/** The fields a file's local header and directory entry share. */
const sharedFields = (name, data) => [
  [20, 2],
  [0x800, 2],
  [0, 2],
  [0, 2],
  [0x21, 2],
  [checksum(data), 4],
  [data.length, 4],
  [data.length, 4],
  [name.length, 2],
  [0, 2],
];

/** One file: what goes in the body, and its line in the directory at the end. */
function entry([fileName, text], offset) {
  const encoder = new TextEncoder();
  const name = encoder.encode(fileName);
  const data = encoder.encode(text);
  const shared = sharedFields(name, data);
  const extra = [
    [0, 2],
    [0, 2],
    [0, 2],
    [0, 4],
    [offset, 4],
  ];
  return {
    body: [bytes([[0x04034b50, 4], ...shared]), name, data],
    listing: [bytes([[0x02014b50, 4], [20, 2], ...shared, ...extra]), name],
    size: LOCAL_HEADER + name.length + data.length,
  };
}

const ending = (count, directorySize, offset) =>
  bytes([
    [0x06054b50, 4],
    [0, 4],
    [count, 2],
    [count, 2],
    [directorySize, 4],
    [offset, 4],
    [0, 2],
  ]);

/** @param files [[name, text]] */
export function zip(files, type) {
  let offset = 0;
  const entries = files.map((file) => {
    const made = entry(file, offset);
    offset += made.size;
    return made;
  });
  const body = entries.flatMap((made) => made.body);
  const directory = entries.flatMap((made) => made.listing);
  const directorySize = directory.reduce((size, part) => size + part.length, 0);
  return new Blob([...body, ...directory, ending(files.length, directorySize, offset)], { type });
}
