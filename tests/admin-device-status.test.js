import assert from 'node:assert/strict';
import test from 'node:test';
import { deviceService } from '../src/services/api/deviceService.js';
import { apiClient } from '../src/services/api/apiClient.js';
import { matchesDevice } from '../src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.logic.js';
import { deleteDisabledDevice, setDeviceDisabled } from '../src/features/admin/pages/DeviceConfiguration/DeviceStatus.js';

test('Legacy devices count as active and status combines with type and search', () => {
  const device = { name: 'Lab Switch', type: 'Switch' };
  assert.ok(matchesDevice(device, { status: 'active', type: 'Switch', query: 'lab' }));
  assert.ok(!matchesDevice(device, { status: 'disabled' }));
  assert.ok(!matchesDevice({ ...device, disabled: true }, { status: 'disabled', type: 'Router' }));
});

test('Deletion requires exact confirmation and current disabled status', async t => {
  const device = { id: 'qa/demo', name: 'QA Router' };
  let current = { ...device };
  let reloads = 0;
  const actions = { load: async () => { reloads++; } };
  t.mock.method(deviceService, 'getDevices', async () => current ? [current] : []);
  t.mock.method(deviceService, 'updateDevice', async (id, data) => {
    assert.equal(id, device.id);
    current = { ...current, ...data };
  });
  const remove = t.mock.method(apiClient, 'delete', async url => {
    assert.equal(url, '/devices/qa%2Fdemo');
    current = null;
  });
  assert.match(await deleteDisabledDevice(device, 'Wrong', actions), /chưa đúng/);
  assert.match(await deleteDisabledDevice(device, device.name, actions), /vô hiệu hóa/);
  assert.equal(remove.mock.callCount(), 0);
  await setDeviceDisabled(device, true, actions);
  assert.equal(current.disabled, true);
  assert.match(await setDeviceDisabled(device, true, actions), /đã thay đổi/);
  await setDeviceDisabled(current, false, actions);
  assert.equal(current.disabled, false);
  await setDeviceDisabled(current, true, actions);
  await deleteDisabledDevice(current, device.name, actions);
  assert.equal(current, null);
  assert.equal(remove.mock.callCount(), 1);
  await deleteDisabledDevice(device, device.name, actions);
  assert.equal(remove.mock.callCount(), 1);
  assert.equal(reloads, 7);
});
