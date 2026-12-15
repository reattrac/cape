import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { scanWithClamAV } from '../server/uploads.js';

async function fakeClamAV(t, verdict) {
  const server = createServer(socket => {
    let input = Buffer.alloc(0);
    let replied = false;
    socket.on('data', chunk => {
      input = Buffer.concat([input, chunk]);
      const commandEnd = input.indexOf(0);
      if (commandEnd < 0) return;
      let offset = commandEnd + 1;
      while (input.length >= offset + 4) {
        const size = input.readUInt32BE(offset);
        if (size === 0) {
          if (!replied) {
            replied = true;
            socket.end(Buffer.from(`stream: ${verdict}\0`));
          }
          return;
        }
        if (input.length < offset + 4 + size) return;
        offset += 4 + size;
      }
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return server.address().port;
}

test('live upload scanner accepts a clean ClamAV verdict', async t => {
  const port = await fakeClamAV(t, 'OK');
  await scanWithClamAV(Buffer.from('safe test file'), {
    host: '127.0.0.1',
    port
  });
});

test('live upload scanner rejects a detected threat', async t => {
  const port = await fakeClamAV(t, 'Test-Signature FOUND');
  await assert.rejects(scanWithClamAV(Buffer.from('test content'), {
    host: '127.0.0.1',
    port
  }), error => error.status === 422);
});

test('live upload scanner fails closed when it is not configured', async () => {
  await assert.rejects(scanWithClamAV(Buffer.from('test content'), {
    host: '',
    port: 3310
  }), error => error.status === 503);
});
