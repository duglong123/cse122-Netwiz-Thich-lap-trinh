import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { basename } from 'node:path';
import test from 'node:test';
import { createSampleData } from '../src/data/sample/index.js';
import { validateDevice } from '../src/features/admin/pages/DeviceConfiguration/DeviceForm.logic.js';
import { transports } from '../src/features/admin/pages/DeviceConfiguration/ProtocolForm.logic.js';

test('admin sample catalogs match the device, protocol and topology forms', () => {
  for (const rows of [data.devices, data.protocols, data.topologies]) {
    assert.ok(rows.length > 0);
    const names = rows.map(row => row.name.trim().toLowerCase());
    assert.ok(names.every(Boolean));
    assert.equal(new Set(names).size, rows.length);
  }
  for (const device of data.devices) {
    assert.equal(validateDevice(device), '');
    assert.equal(typeof (device.disabled ?? false), 'boolean');
  }
  for (const { port, protocol } of data.protocols) {
    assert.ok(Number.isInteger(port) && port >= 1 && port <= 65535);
    assert.ok(Object.hasOwn(transports, protocol));
  }
  for (const { nodes, links } of data.topologies) {
    assert.ok(nodes.length && nodes.every(id => Number.isSafeInteger(id) && id > 0));
    assert.equal(new Set(nodes).size, nodes.length);
    const pairs = new Set();
    for (const link of links) {
      const [a, b] = link;
      assert.ok(link.length === 2 && a !== b && nodes.includes(a) && nodes.includes(b));
      pairs.add([Math.min(a, b), Math.max(a, b)].join('-'));
    }
    assert.equal(pairs.size, links.length);
  }
});

const root = new URL('../src/data/sample/', import.meta.url);
const data = createSampleData();

test('all sample JSON files are exposed under their collection names', () => {
  const keys = new Set(['schemaVersion']);
  for (const path of readdirSync(root, { recursive: true })) {
    if (!path.endsWith('.json')) continue;
    const key = basename(path, '.json').replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
    assert.ok(!keys.has(key), path);
    keys.add(key);
    const rows = JSON.parse(readFileSync(new URL(path, root), 'utf8'));
    assert.ok(Array.isArray(rows), path);
    assert.deepEqual(data[key], rows, path);
  }
  assert.deepEqual(new Set(Object.keys(data)), keys);
  for (const file of data.attachments) {
    assert.equal(statSync(new URL(file.storageKey, root)).size, file.sizeBytes);
  }
});

test('sample edits do not leak into the next copy or assignment snapshots', () => {
  const copy = createSampleData();
  const assignment = copy.classroomAssignments.find(row => row.quizId);
  const quiz = copy.quizzes.find(row => row.id === assignment.quizId);
  const title = quiz.title;
  quiz.title = 'Edited';
  assignment.contentSnapshot.quiz.title = 'Snapshot edit';
  assert.equal(quiz.title, 'Edited');
  const fresh = createSampleData();
  assert.equal(fresh.quizzes.find(row => row.id === quiz.id).title, title);
  assert.deepEqual(fresh, data);
});

test('lesson hierarchy and enrollment scopes agree', () => {
  for (const lesson of data.lessons) {
    const chapter = data.chapters.find(row => row.id === lesson.chapterId);
    const book = data.books.find(row => row.id === chapter.bookId);
    assert.equal(lesson.bookId, book.id);
    assert.equal(lesson.courseId, book.courseId);
    assert.equal(chapter.courseId, book.courseId);
    assert.ok(data.courses.some(row => row.id === book.courseId));
  }
  const scopes = new Set();
  for (const progress of data.learningProgress) {
    const scope = [progress.studentId, progress.enrollmentId, progress.lessonId].join('/');
    assert.ok(!scopes.has(scope), scope);
    scopes.add(scope);
    assert.ok(data.lessons.some(row => row.id === progress.lessonId && row.courseId === progress.courseId));
    if (progress.enrollmentId) {
      assert.ok(data.enrollments.some(row =>
        row.id === progress.enrollmentId && row.studentId === progress.studentId));
    }
  }
});

test('assigned work belongs to the enrolled student, classroom and question set', () => {
  for (const attempt of [...data.quizAttempts, ...data.exerciseSubmissions]) {
    if (!attempt.assignmentId && !attempt.enrollmentId) continue;
    const assignment = data.classroomAssignments.find(row => row.id === attempt.assignmentId);
    const enrollment = data.enrollments.find(row => row.id === attempt.enrollmentId);
    assert.equal(enrollment.studentId, attempt.studentId);
    assert.equal(enrollment.classroomId, assignment.classroomId);
    assert.equal(attempt.exerciseId, assignment.exerciseId);
    assert.equal(attempt.quizId, assignment.quizId);
    assert.ok(attempt.attemptNumber >= 1 && attempt.attemptNumber <= assignment.maxAttempts);
  }
  for (const answer of data.questionAttempts) {
    if (answer.context === 'review') continue;
    const attempt = answer.context === 'quiz'
      ? data.quizAttempts.find(row => row.id === answer.quizAttemptId)
      : data.bossAttempts.find(row => row.id === answer.bossAttemptId);
    assert.equal(answer.studentId, attempt.studentId);
    if (answer.context === 'quiz') {
      assert.ok(data.quizQuestions.some(row =>
        row.quizId === attempt.quizId && row.questionId === answer.questionId));
    }
  }
});

test('each collected protocol card counts once per student regardless of mastery', () => {
  const seen = new Set();
  for (const { studentId, cardId } of data.studentCardCollection) {
    assert.ok(data.users.some(row => row.id === studentId && row.role === 'student'));
    assert.ok(data.protocolCards.some(row => row.id === cardId));
    const key = studentId + '/' + cardId;
    assert.ok(!seen.has(key), key);
    seen.add(key);
  }
  const owned = data.studentCardCollection.filter(row => row.studentId === 'usr-03');
  assert.equal(owned.length, 2);
  assert.equal(owned.filter(row => row.mastery === 'known').length, 1);
});
