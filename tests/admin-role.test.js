import test from 'node:test';
import assert from 'node:assert/strict';
import { roleRestriction } from '../src/features/admin/pages/UserManagement/UserForm.logic.js';

for (const role of ['student','lecturer','admin']) {
  for (const disabled of [true,false]) {
    for (const linked of ['free','class','course']) {
      test([role, disabled, linked].join(' / '), () => {
        const id = 'demo';
        const rooms = linked === 'class' ? [{ students: [{ id }], lecturerId: id }] : [];
        const courses = linked === 'course' ? [{ collaboratorIds: [id] }] : [];
        const reason = roleRestriction({ id, role, disabled }, rooms, courses);
        assert.equal(Boolean(reason), disabled || role === 'admin' || linked !== 'free');
      });
    }
  }
}
