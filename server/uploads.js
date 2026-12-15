import { createConnection } from 'node:net';
import { HttpError } from './domain.js';

export function scanWithClamAV(data, {
  host,
  port
}) {
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
    return Promise.reject(new HttpError(503, 'File scanning is not configured. Please contact the organization.'));
  }

  return new Promise((resolve, reject) => {
    const socket = createConnection({
      host,
      port
    });
    let response = Buffer.alloc(0);
    let settled = false;
    const fail = error => {
      if (settled) return;
      settled = true;
      socket.destroy();
      reject(error);
    };

    socket.setTimeout(15000);
    socket.on('timeout', () => fail(new HttpError(503, 'The file scanner did not respond. Please try again later.')));
    socket.on('error', () => fail(new HttpError(503, 'The file scanner is unavailable. Please try again later.')));
    socket.on('end', () => {
      if (!settled) fail(new HttpError(503, 'The file scanner returned no result. Please try again later.'));
    });
    socket.on('connect', () => {
      socket.write(Buffer.from('zINSTREAM\0'));
      for (let offset = 0; offset < data.length; offset += 64 * 1024) {
        const chunk = data.subarray(offset, Math.min(offset + 64 * 1024, data.length));
        const length = Buffer.alloc(4);
        length.writeUInt32BE(chunk.length);
        socket.write(length);
        socket.write(chunk);
      }
      socket.write(Buffer.alloc(4));
    });
    socket.on('data', chunk => {
      response = Buffer.concat([response, chunk]);
      if (response.length > 4096) {
        fail(new HttpError(503, 'The file scanner returned an invalid response.'));
        return;
      }
      if (!response.includes(0)) return;
      const result = response.toString('utf8').replace(/\0.*$/, '').trim();
      if (/:\s*OK$/.test(result)) {
        settled = true;
        socket.end();
        resolve();
      } else if (/:\s*.+\sFOUND$/.test(result)) {
        fail(new HttpError(422, 'The uploaded file was rejected by the malware scanner.'));
      } else {
        fail(new HttpError(503, 'The file scanner could not safely inspect this file.'));
      }
    });
  });
}
