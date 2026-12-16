/**
 * Gamification, hero profile, inventory, quiz question, and boss battle types.
 *
 * @typedef {Object} InventoryItem
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {'common' | 'rare' | 'epic'} rarity
 * @property {'heal' | 'hint' | 'boost' | 'badge'} effectType
 * @property {number} effectValue
 * @property {string} sourceLabel
 *
 * @typedef {Object} HeroProfile
 * @property {string} id
 * @property {string} name
 * @property {string} title
 * @property {string} avatar
 * @property {number} level
 * @property {number} xp
 * @property {number} nextLevelXp
 * @property {number} hp
 * @property {number} maxHp
 * @property {number} attack
 * @property {number} defense
 * @property {string[]} inventoryItemIds
 *
 * @typedef {Object} Question
 * @property {string} id
 * @property {string} courseId
 * @property {string} chapterId
 * @property {string} knowledgeObjective
 * @property {string} prompt
 * @property {string[]} options
 * @property {number} correctIndex
 * @property {string} explanation
 * @property {'basic' | 'intermediate' | 'advanced'} difficulty
 *
 * @typedef {Object} BossProgress
 * @property {string} chapterId
 * @property {boolean} defeated
 * @property {number} attempts
 * @property {string[]} passedQuestionIds
 * @property {string[]} wrongQuestionIds
 * @property {number} bestAccuracy
 *
 * @typedef {Object} WrongAnswerRecord
 * @property {string} id
 * @property {string} questionId
 * @property {string} courseId
 * @property {string} chapterId
 * @property {number} selectedIndex
 * @property {number} attempts
 * @property {'needs_review' | 'resolved'} status
 * @property {string} lastAttemptAt
 */

export {};
