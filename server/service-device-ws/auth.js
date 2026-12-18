import {createHash} from 'node:crypto';
import {
  FIRST_CHARACTER,
  MAX_DEVICE_SECRET_CHARACTERS,
} from '../../constraints.js';
import {honeycombDBConnectionPool} from './sqlConnectionPool.js';

export const secretAuthenticationError = {
  OK: 0,
  DEVICEID: 1,
  SECRET: 2,
};

function saltAndRehash(secret, salt) {
  const hash = createHash('sha512');
  hash.update(secret + salt);
  return hash.digest('hex');
}

export async function deviceSecretAuthentication(deviceSecret, deviceID) {
  const trimmedSecret = deviceSecret.substring(FIRST_CHARACTER, MAX_DEVICE_SECRET_CHARACTERS).trim();
  const [devices] = await honeycombDBConnectionPool.execute(
    'SELECT saltedDeviceSecret, deviceSecretSalt FROM Honeycomb.Device WHERE deviceID = ?',
    [deviceID],
  );

  if (!devices.length)
    return secretAuthenticationError.DEVICEID;
  if (saltAndRehash(trimmedSecret, devices[0].deviceSecretSalt) !== devices[0].saltedDeviceSecret)
    return secretAuthenticationError.SECRET;
  return secretAuthenticationError.OK;
}
