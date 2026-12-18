export function getDeviceTableNameFromID(deviceID) {
  return `Device${deviceID}_Table`;
}

export async function addDatapointLogic(objectFromResponse, tableName, sqlConnectionPool, deviceID) {
  const [deviceQuery, columnQuery] = await Promise.all([
    sqlConnectionPool.execute('SELECT isCompositeDevice FROM Honeycomb.Device WHERE deviceID = ?', [deviceID]),
    sqlConnectionPool.execute(`SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_NAME = '${tableName}'`),
  ]);

  if (deviceQuery[0][0].isCompositeDevice)
    return false;

  const columns = [];
  const values = [];
  for (const {COLUMN_NAME: columnName} of columnQuery[0]) {
    const value = objectFromResponse[columnName];
    if (value === undefined || value === null)
      continue;
    columns.push(columnName);
    values.push(value);
  }

  const placeholders = Array(columns.length).fill('?');
  await sqlConnectionPool.execute(
    `INSERT INTO Honeycomb.${tableName} (${columns.join(',')}) VALUES (${placeholders.join(',')})`,
    values,
  );
  return true;
}
