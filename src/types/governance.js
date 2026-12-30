/**
 * Classroom, analytics, collaborative governance, moderation logs, and persisted app state types.
 *
 * @typedef {import('./user.js').Role} Role
 * @typedef {import('./user.js').UserAccount} UserAccount
 * @typedef {import('./course.js').Course} Course
 * @typedef {import('./game.js').HeroProfile} HeroProfile
 * @typedef {import('./game.js').InventoryItem} InventoryItem
 * @typedef {import('./game.js').Question} Question
 * @typedef {import('./game.js').BossProgress} BossProgress
 * @typedef {import('./game.js').WrongAnswerRecord} WrongAnswerRecord
 * @typedef {import('./note.js').Note} Note
 *
 * @typedef {Object} LearningHistoryItem
 * @property {string} id
 * @property {string} action
 * @property {string} detail
 * @property {string} timestamp
 *
 * @typedef {Object} StudentMetric
 * @property {string} id
 * @property {string} name
 * @property {string} studentCode
 * @property {string} email
 * @property {number} progressPercent
 * @property {number} completedChapters
 * @property {number} bossesDefeated
 * @property {number} accuracyRate
 * @property {string} lastActive
 * @property {string[]} difficultTopics
 * @property {LearningHistoryItem[]} learningHistory
 *
 * @typedef {Object} Classroom
 * @property {string} id
 * @property {string} name
 * @property {string} code
 * @property {string} courseId
 * @property {string} lecturerId
 * @property {string} joinCode
 * @property {string} semester
 * @property {StudentMetric[]} students
 *
 * @typedef {Object} ProposalVote
 * @property {'approved' | 'rejected'} decision
 * @property {string} [comment]
 * @property {string} votedAt
 *
 * @typedef {Object} ChangeProposal
 * @property {string} id
 * @property {string} courseId
 * @property {string} chapterId
 * @property {string} lessonId
 * @property {string} lessonTitle
 * @property {string} proposerId
 * @property {string} summary
 * @property {string} beforeContent
 * @property {string} afterContent
 * @property {string} createdAt
 * @property {'pending' | 'approved' | 'rejected'} status
 * @property {Object.<string, ProposalVote>} votes
 *
 * @typedef {Object} ModerationLogEntry
 * @property {string} id
 * @property {'warning' | 'reminder' | 'lock' | 'unlock'} action
 * @property {string} targetLabel
 * @property {string} courseId
 * @property {string} chapterId
 * @property {string} lessonId
 * @property {string} reason
 * @property {string} actorName
 * @property {string} timestamp
 * @property {import('./course.js').LessonModeration} [moderation] Trạng thái bài học sau thao tác.
 *
 * @typedef {Object} PersistedDemoState
 * @property {Role} role
 * @property {string} currentUserId
 * @property {string} activeCourseId
 * @property {string} activeChapterId
 * @property {string} activeLessonId
 * @property {HeroProfile} hero
 * @property {Course[]} courses
 * @property {Question[]} questions
 * @property {InventoryItem[]} inventoryCatalog
 * @property {string[]} completedLessonIds
 * @property {string[]} completedMissionIds
 * @property {Object.<string, BossProgress>} bossProgress
 * @property {WrongAnswerRecord[]} wrongAnswers
 * @property {Note[]} notes
 * @property {Classroom[]} classrooms
 * @property {ChangeProposal[]} proposals
 * @property {ModerationLogEntry[]} moderationLogs
 * @property {LearningHistoryItem[]} studentHistory
 * @property {UserAccount[]} lecturers
 * @property {UserAccount} demoStudent
 * @property {UserAccount} demoAdmin
 */

export {};
