import {readFileSync} from 'node:fs';
import {env, loadEnvFile} from 'node:process';
import {Agent, fetch} from 'undici';

loadEnvFile('./.env');

const bridgeAgent = new Agent({
  connect: {
    cert: readFileSync('../../localhost-client.pem'),
    key: readFileSync('../../localhost-client-key.pem'),
    ca: readFileSync(env.CA_CERT_PATH),
  },
});

export async function putToDeviceViaBridge(object, deviceID) {
  const response = await fetch(`https://localhost:${env.WEBSOCKET_HTTP_PORT}/putToDevice/${deviceID}`, {
    method: 'POST',
    headers: {'content-type': 'application/json'},
    body: JSON.stringify(object),
    dispatcher: bridgeAgent,
  });
  if (!response.ok)
    throw new Error(`WebSocket service returned HTTP ${response.status}.`);
  return response.json();
}
