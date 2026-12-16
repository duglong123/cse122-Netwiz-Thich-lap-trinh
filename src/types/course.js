/**
 * Course, chapter, lesson, interactive mission, and boss domain types.
 *
 * @typedef {Object} ModerationWarning
 * @property {string} id
 * @property {'warning' | 'reminder'} type
 * @property {string} message
 * @property {string} actorName
 * @property {string} createdAt
 *
 * @typedef {Object} LessonModeration
 * @property {'normal' | 'warned' | 'locked'} status
 * @property {string} [reason]
 * @property {string} [lockedBy]
 * @property {string} [lockedAt]
 * @property {ModerationWarning[]} warnings
 *
 * @typedef {Object} LessonVersion
 * @property {number} version
 * @property {string} updatedAt
 * @property {string} updatedBy
 * @property {string} summary
 * @property {string} content
 *
 * @typedef {Object} Lesson
 * @property {string} id
 * @property {string} title
 * @property {number} durationMinutes
 * @property {string} summary
 * @property {string} content
 * @property {string[]} keyTakeaways
 * @property {'published' | 'draft' | 'archived'} status
 * @property {number} version
 * @property {LessonVersion[]} versionHistory
 * @property {LessonModeration} moderation
 *
 * @typedef {Object} MatchPair
 * @property {string} id
 * @property {string} left
 * @property {string} right
 *
 * @typedef {Object} OrderItem
 * @property {string} id
 * @property {string} label
 * @property {string} detail
 * @property {number} correctPosition
 *
 * @typedef {Object} ScenarioQuestion
 * @property {string} id
 * @property {string} prompt
 * @property {string[]} options
 * @property {string} correctOption
 * @property {string} explanation
 *
 * @typedef {Object} InteractiveMission
 * @property {string} id
 * @property {string} chapterId
 * @property {string} title
 * @property {'match' | 'order' | 'scenario'} type
 * @property {string} description
 * @property {string} rewardItemId
 * @property {MatchPair[]} [matchPairs]
 * @property {OrderItem[]} [orderItems]
 * @property {ScenarioQuestion[]} [scenarioItems]
 *
 * @typedef {Object} Boss
 * @property {string} id
 * @property {string} chapterId
 * @property {string} name
 * @property {string} title
 * @property {string} avatar
 * @property {number} maxHp
 * @property {number} attackPower
 * @property {string} trait
 * @property {string} description
 *
 * @typedef {Object} Chapter
 * @property {string} id
 * @property {number} order
 * @property {string} title
 * @property {string} summary
 * @property {Lesson[]} lessons
 * @property {InteractiveMission} mission
 * @property {Boss} boss
 *
 * @typedef {Object} Course
 * @property {string} id
 * @property {string} code
 * @property {string} title
 * @property {string} subtitle
 * @property {string} category
 * @property {'Cơ bản' | 'Trung cấp' | 'Nâng cao'} level
 * @property {boolean} isPublic
 * @property {string[]} collaboratorIds
 * @property {Chapter[]} chapters
 * @property {number} enrolledCount
 * @property {string} updatedAt
 */

export {};
