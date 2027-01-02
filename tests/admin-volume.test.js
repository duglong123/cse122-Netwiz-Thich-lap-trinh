import test from 'node:test';
import assert from 'node:assert/strict';
import { matches } from '../src/features/admin/pages/UserManagement/UserManagement.logic.js';
import { validateUser } from '../src/features/admin/pages/UserManagement/UserForm.logic.js';
import { matchesDevice } from '../src/features/admin/pages/DeviceConfiguration/DeviceConfiguration.logic.js';
import { validateDevice } from '../src/features/admin/pages/DeviceConfiguration/DeviceForm.logic.js';

test('10,000 accounts across 72 search, role and status combinations', () => {
  const users = Array.from({ length: 10000 }, (_, i) => ({
    name: 'Đỗ Mỹ Hạnh', email: 'h' + i + '@qa.edu', code: 'SV-' + i,
    role: ['student','lecturer','admin'][i % 3], disabled: i % 2 === 0,
  }));
  for (const role of ['', 'student','lecturer','admin']) {
    for (const status of ['', 'disabled','active']) {
      for (const query of ['', 'DO MY HANH',' đỗ  mỹ ','@qa.edu','sv-', 'no match']) {
        const expected = users.filter(u => (!role || u.role === role)
          && (!status || u.disabled === (status === 'disabled')) && query !== 'no match');
        assert.equal(users.filter(u => matches(u, { role, status, query })).length, expected.length);
      }
    }
  }
});

test('10,000 generated user and device records including invalid fields', () => {
  for (let i = 0; i < 10000; i++) {
    const user = { name: 'Đỗ Huy', email: 'qa' + i + '@qa.edu', code: 'SV-' + i };
    assert.equal(validateUser(user), '');
    assert.ok(validateUser({ ...user, email: 'qa' + i + '@' }));
    assert.ok(validateUser({ ...user, code: '  ' }));
    const device = { name: 'Router-' + i, type: 'Router', ip: '10.0.' + Math.floor(i / 250) + '.' + (i % 250 + 1) };
    assert.equal(validateDevice(device), '');
    assert.ok(validateDevice({ ...device, ip: '256.' + i + '.0.1' }));
    assert.ok(matchesDevice(device, { type: 'Router', query: device.ip }));
    assert.ok(!matchesDevice(device, { type: 'Hub' }));
  }
});
