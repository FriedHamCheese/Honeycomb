import {readFileSync} from 'node:fs';
import {Agent, fetch} from 'undici';

process.loadEnvFile(new URL('./.env', import.meta.url));

const deviceServiceUrl = new URL(process.env.DEVICE_SERVICE_DOMAIN);
deviceServiceUrl.protocol = 'https:';

const deviceServiceAgent = new Agent({
  connect: {
    cert: readFileSync('../../localhost-client.pem'),
    key: readFileSync('../../localhost-client-key.pem'),
    ca: readFileSync(process.env.CA_CERT_PATH),
  },
});

export function fetchDeviceService(path, options = {}) {
  return fetch(`${deviceServiceUrl.origin}${path}`, {
    ...options,
    dispatcher: deviceServiceAgent,
  });
}
