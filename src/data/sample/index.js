import users from './accounts/users.json' with { type: 'json' };

import devices from './admin/devices.json' with { type: 'json' };
import protocols from './admin/protocols.json' with { type: 'json' };
import topologies from './admin/topologies.json' with { type: 'json' };

import courses from './courses/courses.json' with { type: 'json' };
import books from './courses/books.json' with { type: 'json' };
import chapters from './courses/chapters.json' with { type: 'json' };
import lessons from './courses/lessons.json' with { type: 'json' };
import chapterVisualThemes from './courses/chapter-visual-themes.json' with { type: 'json' };
import attachments from './courses/attachments.json' with { type: 'json' };

import classrooms from './classrooms/classrooms.json' with { type: 'json' };
import enrollments from './classrooms/enrollments.json' with { type: 'json' };
import classroomAssignments from './classrooms/classroom-assignments.json' with { type: 'json' };

import learningProgress from './learning/learning-progress.json' with { type: 'json' };
import notes from './learning/notes.json' with { type: 'json' };
import bookmarks from './learning/bookmarks.json' with { type: 'json' };
import learningActivities from './learning/learning-activities.json' with { type: 'json' };

import questions from './quizzes/questions.json' with { type: 'json' };
import quizzes from './quizzes/quizzes.json' with { type: 'json' };
import quizQuestions from './quizzes/quiz-questions.json' with { type: 'json' };
import quizAttempts from './quizzes/quiz-attempts.json' with { type: 'json' };
import questionAttempts from './quizzes/question-attempts.json' with { type: 'json' };
import wrongAnswers from './quizzes/wrong-answers.json' with { type: 'json' };

import exercises from './exercises/exercises.json' with { type: 'json' };
import exerciseSubmissions from './exercises/exercise-submissions.json' with { type: 'json' };

import topologySimulationLabs from './labs/topology-simulation-labs.json' with { type: 'json' };
import subnetLabExercises from './labs/subnet-lab-exercises.json' with { type: 'json' };
import subnetLabAttempts from './labs/subnet-lab-attempts.json' with { type: 'json' };

import protocolCards from './cards/protocol-cards.json' with { type: 'json' };
import studentCardCollection from './cards/student-card-collection.json' with { type: 'json' };

import heroProfiles from './gamification/hero-profiles.json' with { type: 'json' };
import levelThresholds from './gamification/level-thresholds.json' with { type: 'json' };
import inventoryItems from './gamification/inventory-items.json' with { type: 'json' };
import rewardTransactions from './gamification/reward-transactions.json' with { type: 'json' };
import interactiveMissions from './gamification/interactive-missions.json' with { type: 'json' };
import missionCompletions from './gamification/mission-completions.json' with { type: 'json' };
import bosses from './gamification/bosses.json' with { type: 'json' };
import bossAttempts from './gamification/boss-attempts.json' with { type: 'json' };

import guestFeedback from './feedback/guest-feedback.json' with { type: 'json' };
import feedbackVotes from './feedback/feedback-votes.json' with { type: 'json' };

import notifications from './notifications/notifications.json' with { type: 'json' };
import notificationReceipts from './notifications/notification-receipts.json' with { type: 'json' };

import changeProposals from './governance/change-proposals.json' with { type: 'json' };
import auditLogs from './governance/audit-logs.json' with { type: 'json' };

/** Mỗi lần gọi trả về một bộ mẫu độc lập, kể cả đề và các bản chụp lồng nhau. */
export function createSampleData() {
  return structuredClone({
    schemaVersion: '2.0',
    users,

    devices,
    protocols,
    topologies,

    courses,
    books,
    chapters,
    lessons,
    chapterVisualThemes,
    attachments,

    classrooms,
    enrollments,
    classroomAssignments,

    learningProgress,
    notes,
    bookmarks,
    learningActivities,

    questions,
    quizzes,
    quizQuestions,
    quizAttempts,
    questionAttempts,
    wrongAnswers,

    exercises,
    exerciseSubmissions,

    topologySimulationLabs,
    subnetLabExercises,
    subnetLabAttempts,

    protocolCards,
    studentCardCollection,

    heroProfiles,
    levelThresholds,
    inventoryItems,
    rewardTransactions,
    interactiveMissions,
    missionCompletions,
    bosses,
    bossAttempts,

    guestFeedback,
    feedbackVotes,

    notifications,
    notificationReceipts,

    changeProposals,
    auditLogs,
  });
}
