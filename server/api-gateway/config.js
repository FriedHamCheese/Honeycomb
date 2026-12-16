process.loadEnvFile(new URL('./.env', import.meta.url));

export const GATEWAY_PORT = Number(process.env.GATEWAY_PORT);
const userServiceEndpoint = new URL(process.env.USER_SERVICE_ENDPOINT);
userServiceEndpoint.protocol = 'https:';

export const SERVICE_ENDPOINTS = {
  user: userServiceEndpoint.origin,
  device: (() => {
    const endpoint = new URL(process.env.DEVICE_SERVICE_ENDPOINT);
    endpoint.protocol = 'https:';
    return endpoint.origin;
  })(),
};
export const USER_ROUTE_PREFIXES = ['/apiv1/user', '/apiv1/dashboard'];
export const DEVICE_ROUTE_PREFIX = '/apiv1/device';
