import {readFileSync} from 'node:fs';
import https from 'node:https';
import express from 'express';
import {webSocketRouter} from './apiv1/webSockets.js';
import {sqlConnectionPool} from './sqlConnectionPool.js';

const key = readFileSync('../../localhost-key.pem');
const cert = readFileSync('../../localhost.pem');
const ca = readFileSync(process.env.CA_CERT_PATH);
const websocketPort = Number(process.env.WEBSOCKET_PORT);
const bridgePort = Number(process.env.DEVICE_WS_BRIDGE_PORT);

const websocketServer = https.createServer({key, cert});
webSocketRouter.createSocket(websocketServer, '/websocketapiv1');
webSocketRouter.begin();

const bridgeApp = express();
bridgeApp.use(express.json({limit: '16kb'}));
bridgeApp.post('/putToDevice/:deviceID', (request, response) => {
  const deviceID = Number(request.params.deviceID);
  if (!Number.isSafeInteger(deviceID) || deviceID < 0 || !request.body || typeof request.body !== 'object' || Array.isArray(request.body))
    return response.status(400).json({error: 'A valid device ID and JSON object are required.'});

  return response.json({sent: webSocketRouter.putToDevice(request.body, deviceID)});
});

const bridgeServer = https.createServer({
  key,
  cert,
  ca,
  requestCert: true,
  rejectUnauthorized: true,
}, bridgeApp);

websocketServer.listen(websocketPort, () => {
  console.log(`Honeycomb device WebSocket service running on port ${websocketPort}.`);
});

bridgeServer.listen(bridgePort, async () => {
  await sqlConnectionPool.execute('SELECT 1');
  console.log(`Honeycomb device WebSocket mTLS bridge running on port ${bridgePort}.`);
});
