/**
 * User, role, routing, API status, and UI toast domain types.
 *
 * @typedef {'guest' | 'student' | 'lecturer' | 'admin'} Role
 * @typedef {'loading' | 'connected' | 'offline' | 'error'} ApiStatus
 * @typedef {'landing' | 'discovery' | 'course-preview' | 'shared-note' | 'student-dashboard' | 'learning' | 'boss-battle' | 'notes' | 'lecturer-dashboard' | 'classrooms' | 'knowledge' | 'proposals' | 'analytics' | 'admin-dashboard' | 'moderation'| 'admin-user-management' | 'admin-device-config'} RoutePage
 *
 * @typedef {Object} UserAccount
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {'student' | 'lecturer' | 'admin'} role
 * @property {string} title
 * @property {string} code
 *
 * @typedef {Object} ToastItem
 * @property {string} id
 * @property {'info' | 'success' | 'warning' | 'error'} type
 * @property {string} title
 * @property {string} [message]
 */

export {};
