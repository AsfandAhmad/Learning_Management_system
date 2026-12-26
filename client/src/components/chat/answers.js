/** Ready-made help, matched on this device: nothing is sent anywhere. Roles: guest, student, teacher, admin. */

const EVERYONE = ['guest', 'student', 'teacher', 'admin'];

/**
 * `keywords` are phrases; one counts when the question contains all of its words in any order.
 * `link` leads to the page the answer talks about.
 */
export const ANSWERS = [
  // Finding and joining courses
  {
    id: 'enroll-guest',
    roles: ['guest'],
    question: 'How do I enroll in a course?',
    keywords: ['enroll', 'join course', 'start course', 'take course', 'join class'],
    text: 'Open a course from the catalogue and choose "Log in to enroll". Once you have a student account, the button becomes "Enroll in this course".',
    link: { to: '/courses', label: 'Browse courses' },
  },
  {
    id: 'enroll-student',
    roles: ['student'],
    question: 'How do I enroll in a course?',
    keywords: ['enroll', 'join course', 'start course', 'take course', 'join class'],
    text: 'Go to Browse courses, open the course you like and choose "Enroll in this course". It then appears on your dashboard.',
    link: { to: '/student/courses', label: 'Browse courses' },
  },
  {
    id: 'find-course',
    roles: ['guest'],
    question: 'How do I find a course?',
    keywords: ['find course', 'search', 'browse', 'category', 'catalogue', 'catalog', 'level', 'beginner', 'what course'],
    text: 'In the course catalogue you can search by title, description or instructor, and filter by category and level.',
    link: { to: '/courses', label: 'Open the catalogue' },
  },
  {
    id: 'find-course-student',
    roles: ['student'],
    question: 'How do I find a course?',
    keywords: ['find course', 'search', 'browse', 'category', 'catalogue', 'catalog', 'level', 'beginner', 'what course'],
    text: 'Browse courses lets you search by title, description or instructor, and filter by category and level.',
    link: { to: '/student/courses', label: 'Browse courses' },
  },
  {
    id: 'price',
    roles: ['guest', 'student'],
    question: 'Do courses cost money?',
    keywords: ['cost', 'price', 'pay', 'payment', 'free', 'money', 'fee', 'refund'],
    text: 'NexLern has no payments. Any published course is open to every student account.',
  },
  {
    id: 'leave-course',
    roles: ['student'],
    question: 'How do I leave a course?',
    keywords: ['leave', 'unenroll', 'drop course', 'quit', 'cancel course', 'cancel enroll'],
    text: 'Open the course, go to its About tab and choose "Leave course". You cannot leave a course you already hold a certificate for.',
  },

  // Accounts
  {
    id: 'create-account',
    roles: ['guest'],
    question: 'How do I create an account?',
    keywords: ['create account', 'register', 'sign up', 'signup', 'new account', 'make account'],
    text: 'Create a student account with your name, email and a password of at least 8 characters. You can use it right away.',
    link: { to: '/student/register', label: 'Create a student account' },
  },
  {
    id: 'become-instructor',
    roles: ['guest', 'student'],
    question: 'How do I become an instructor?',
    keywords: ['instructor', 'teach', 'teacher', 'become teacher', 'become instructor', 'create course', 'cv'],
    text: 'Sign up on the instructor page. You can add your CV as a PDF, DOC or DOCX file of up to 5 MB. An admin reviews your application, and you can log in once it is approved.',
    link: { to: '/instructor/register', label: 'Apply as an instructor', guestOnly: true },
  },
  {
    id: 'login-problem',
    roles: ['guest'],
    question: 'Why can I not log in?',
    keywords: ['log in', 'login', 'sign in', 'cannot log in', 'blocked', 'invalid credential', 'awaiting approval'],
    text: 'Students and instructors have separate login pages, so check that you are on the right one. Instructors can log in only after an admin approves them. If the message says your account is blocked, an admin has turned it off.',
    link: { to: '/student/login', label: 'Student login' },
  },
  {
    id: 'forgot-password',
    roles: ['guest'],
    question: 'I forgot my password',
    keywords: ['password', 'forgot password', 'reset password', 'lost password'],
    text: 'NexLern cannot reset a forgotten password yet. If you are still logged in on another device, you can change it there on your Profile page, but you need the current password.',
  },
  {
    id: 'change-password-student',
    roles: ['student'],
    question: 'How do I change my name or password?',
    keywords: ['password', 'change password', 'change name', 'profile', 'email', 'account detail', 'edit account'],
    text: 'Your Profile page has your name and a form to change your password. You need your current password. The email cannot be changed.',
    link: { to: '/student/profile', label: 'Open profile' },
  },
  {
    id: 'change-password-teacher',
    roles: ['teacher'],
    question: 'How do I change my profile, CV or password?',
    keywords: ['password', 'change password', 'change name', 'profile', 'email', 'cv', 'bio', 'qualification'],
    text: 'Your Profile page has your name, qualification, bio, CV and password. The email cannot be changed. Only you and admins can see your CV.',
    link: { to: '/teacher/profile', label: 'Open profile' },
  },
  {
    id: 'password-admin',
    roles: ['admin'],
    question: 'How do I change my admin password?',
    keywords: ['password', 'change password', 'profile', 'email'],
    text: 'Admin accounts have no profile page, so the password cannot be changed inside NexLern.',
  },

  // Learning
  {
    id: 'complete-lesson',
    roles: ['student'],
    question: 'How do I complete a lesson?',
    keywords: ['complete lesson', 'finish lesson', 'mark complete', 'mark lesson', 'lesson done', 'lesson', 'video'],
    text: 'Open the lesson and choose "Mark as complete" at the top. Your course progress goes up. Choosing the same button again undoes it.',
    link: { to: '/student/dashboard', label: 'Go to my courses' },
  },
  {
    id: 'notes',
    roles: ['student'],
    question: 'Can I take notes?',
    keywords: ['note', 'take note', 'write note', 'add note'],
    text: 'Yes. Every lesson has a "My notes" box under it, and only you can see what you write. On uploaded videos, a note also remembers the moment you wrote it.',
  },
  {
    id: 'progress',
    roles: ['student'],
    question: 'Where can I see my progress?',
    keywords: ['progress', 'streak', 'activity', 'graph', 'chart', 'score', 'average'],
    text: 'The Progress page shows your course completion, activity, quiz scores and assignment grades. Your streak counts the days in a row on which you learned something.',
    link: { to: '/student/progress', label: 'Open progress' },
  },
  {
    id: 'quiz-student',
    roles: ['student'],
    question: 'How do quizzes work?',
    keywords: ['quiz', 'take quiz', 'start quiz', 'test', 'exam', 'retake', 'timer', 'timer end', 'time limit', 'pass mark'],
    text: 'Open a course and choose the Quizzes tab. Questions are multiple choice and are marked as soon as you submit. You can retake a quiz. If it has a time limit, the timer keeps running when you leave. Stay on the page until you submit: when time runs out, your answers are sent by themselves only while the quiz page is open.',
  },
  {
    id: 'assignment-student',
    roles: ['student'],
    question: 'How do I submit an assignment?',
    keywords: ['assignment', 'homework', 'submit', 'submission', 'hand in', 'deadline', 'due date', 'late', 'upload file'],
    text: 'Open the course, choose the Assignments tab and open the assignment. You hand in a file of up to 25 MB, a written answer or a link, depending on what it asks for. You can replace your work until it is graded, unless the due date has passed and late work is not accepted.',
  },
  {
    id: 'grades',
    roles: ['student'],
    question: 'Where do I find my grades?',
    keywords: ['grade', 'mark', 'feedback', 'result'],
    text: 'Open the assignment again after your instructor has graded it to see your marks and feedback. Your averages are on the Progress page.',
    link: { to: '/student/progress', label: 'Open progress' },
  },
  {
    id: 'certificate-student',
    roles: ['student'],
    question: 'How do I get a certificate?',
    keywords: ['certificate', 'diploma', 'download certificate', 'print certificate', 'finish course', 'complete course'],
    text: 'Complete every lesson of a course. Its instructor can then issue your certificate, which appears on the Certificates page. From there you can print it or save it as a PDF.',
    link: { to: '/student/certificates', label: 'Open certificates' },
  },
  {
    id: 'certificate-guest',
    roles: ['guest'],
    question: 'Do I get a certificate?',
    keywords: ['certificate', 'diploma'],
    text: 'When you complete every lesson of a course, its instructor can issue you a certificate. You can print it or save it as a PDF.',
  },

  {
    id: 'change-note',
    roles: ['student'],
    question: 'How do I edit or delete a note?',
    keywords: ['edit note', 'delete note'],
    text: 'Open the lesson and find the note under "My notes". Each note has an "Edit" and a "Delete" button.',
  },
  {
    id: 'delete-account',
    roles: EVERYONE,
    question: 'How do I delete an account?',
    keywords: ['delete account', 'close account', 'delete profile', 'deactivate account', 'delete student', 'delete teacher'],
    text: 'Accounts cannot be deleted inside NexLern. An admin can block a student or withdraw the approval of an instructor, which stops them from logging in. Instructors cannot remove a student from a course.',
  },

  // Teaching
  {
    id: 'create-course',
    roles: ['teacher'],
    question: 'How do I create a course?',
    keywords: ['create course', 'new course', 'add course', 'make course', 'start course'],
    text: 'Go to My courses and choose "Create course". It starts as a draft that only you and admins can see. Add sections and lessons, then publish it.',
    link: { to: '/teacher/courses', label: 'Open my courses' },
  },
  {
    id: 'add-lesson',
    roles: ['teacher'],
    question: 'How do I add a lesson or video?',
    keywords: ['lesson', 'add lesson', 'add section', 'add video', 'video', 'youtube', 'upload', 'document', 'section', 'pdf', 'content', 'file size', 'video size', 'big video'],
    text: 'Add a lesson with a YouTube link or by uploading a file. Videos can be MP4, WebM, OGG or MOV up to 500 MB, and documents up to 100 MB each. Lessons belong to a section, which you add in the Curriculum tab of the course.',
    link: { to: '/teacher/lessons/new', label: 'Add a lesson' },
  },
  {
    id: 'media-library',
    roles: ['teacher'],
    question: 'What is the media library?',
    keywords: ['media', 'library', 'media library', 'my file', 'my video', 'find file'],
    text: 'The media library lists the videos, links and documents of your own courses in one place. You can search it, open a file, edit it, or delete it from its lesson.',
    link: { to: '/teacher/media', label: 'Open media library' },
  },
  {
    id: 'publish',
    roles: ['teacher'],
    question: 'How do I publish a course?',
    keywords: ['publish', 'unpublish', 'draft', 'visible course', 'catalogue'],
    text: 'Open the course and choose "Publish". It needs at least one lesson that is not hidden. Unpublishing takes it out of the catalogue, and students who are already enrolled keep their access.',
    link: { to: '/teacher/courses', label: 'Open my courses' },
  },
  {
    id: 'hide-lesson-teacher',
    roles: ['teacher'],
    question: 'Can I hide a lesson?',
    keywords: ['hide', 'hidden', 'hide lesson', 'hide video', 'show lesson', 'invisible'],
    text: 'Yes. Open the course and press the eye button beside the lesson on the Curriculum tab. Students cannot see a hidden lesson, and it does not count towards their progress. If an admin hid the lesson, only an admin can show it again.',
    link: { to: '/teacher/courses', label: 'Open my courses' },
  },
  {
    id: 'quiz-teacher',
    roles: ['teacher'],
    question: 'How do I add a quiz?',
    keywords: ['quiz', 'add quiz', 'add question', 'question', 'test', 'exam', 'time limit', 'pass mark'],
    text: 'Open the course, choose the Assessments tab and then "Add quiz". Add multiple-choice questions with four options each. Quizzes are marked automatically, and students can take one only when it has a question.',
    link: { to: '/teacher/courses', label: 'Open my courses' },
  },
  {
    id: 'grade-teacher',
    roles: ['teacher'],
    question: 'How do I set and grade assignments?',
    keywords: ['assignment', 'add assignment', 'grade', 'grading', 'submission', 'homework', 'feedback', 'mark'],
    text: 'In the Assessments tab of a course, choose "Add assignment". Students hand in a file, text or a link. Open the submissions of the assignment to give marks and feedback.',
    link: { to: '/teacher/courses', label: 'Open my courses' },
  },
  {
    id: 'certificate-teacher',
    roles: ['teacher'],
    question: 'How do I issue a certificate?',
    keywords: ['certificate', 'issue certificate', 'student progress', 'my student', 'enrolled student'],
    text: 'Open the course and its Students tab, which shows everyone\'s progress. "Issue certificate" appears next to students who have completed the course. A certificate cannot be taken back.',
    link: { to: '/teacher/courses', label: 'Open my courses' },
  },
  {
    id: 'change-lesson',
    roles: ['teacher'],
    question: 'How do I edit, move or delete a lesson?',
    keywords: [
      'edit lesson', 'move lesson', 'delete lesson', 'edit video', 'delete video', 'edit section', 'move section',
      'delete section', 'section order', 'lesson order', 'edit content', 'move content', 'delete content', 'curriculum',
    ],
    text: 'Open the course and its Curriculum tab. Beside every section and lesson are arrows to move it up or down, a pencil to edit it and a bin to delete it. Deleting is permanent, and deleting a section also deletes its lessons.',
    link: { to: '/teacher/courses', label: 'Open my courses' },
  },
  {
    id: 'change-file',
    roles: ['teacher'],
    question: 'How do I rename or delete a file?',
    keywords: ['rename file', 'delete file', 'edit file', 'rename document', 'delete document', 'edit document', 'delete pdf'],
    text: 'Find the file in the media library. "Edit" on a document changes its name, and "Delete" removes it from its lesson.',
    link: { to: '/teacher/media', label: 'Open media library' },
  },
  {
    id: 'change-assessment',
    roles: ['teacher'],
    question: 'How do I edit or delete a quiz or assignment?',
    keywords: [
      'edit quiz', 'delete quiz', 'edit question', 'delete question', 'quiz question', 'edit assignment', 'delete assignment',
    ],
    text: 'Open the course and its Assessments tab. Every quiz and assignment has a pencil to edit it and a bin to delete it. Open a quiz to edit or delete its questions.',
    link: { to: '/teacher/courses', label: 'Open my courses' },
  },
  {
    id: 'change-course',
    roles: ['teacher'],
    question: 'How do I edit the details of a course?',
    keywords: ['edit course', 'course detail', 'course title', 'course image', 'thumbnail', 'edit image', 'course setting'],
    text: 'Open the course and its Settings tab. You can change the title, description, category, level and thumbnail there.',
    link: { to: '/teacher/courses', label: 'Open my courses' },
  },
  {
    id: 'delete-course',
    roles: ['teacher'],
    question: 'How do I delete a course?',
    keywords: ['delete course', 'remove course'],
    text: 'Open the course and its Settings tab. A course with enrolled students cannot be deleted, but you can unpublish it instead.',
    link: { to: '/teacher/courses', label: 'Open my courses' },
  },

  // Administration
  {
    id: 'approve-teacher',
    roles: ['admin'],
    question: 'How do I approve an instructor?',
    keywords: ['approve', 'approval', 'reject', 'application', 'instructor', 'teacher', 'cv', 'pending'],
    text: 'Open Teachers and choose "Review" next to a name. You can read the CV there, then approve or reject the application. Instructors can log in only after approval.',
    link: { to: '/admin/teachers?status=Pending', label: 'Review applications' },
  },
  {
    id: 'block-student',
    roles: ['admin'],
    question: 'How do I block a student?',
    keywords: ['block', 'unblock', 'ban', 'student', 'student account', 'block account'],
    text: 'Open Students and choose "Block" next to the name. They can no longer log in, but their courses and progress are kept. "Unblock" gives access back.',
    link: { to: '/admin/students', label: 'Open students' },
  },
  {
    id: 'manage-content',
    roles: ['admin'],
    question: 'How do I manage course content?',
    keywords: [
      'content', 'lesson', 'video', 'youtube', 'upload', 'document', 'file', 'hide lesson', 'edit lesson', 'delete lesson',
      'add lesson', 'add video', 'edit video', 'delete video', 'hide video', 'rename file', 'delete file', 'media',
    ],
    text: 'The Content page lists the lessons and files of every course. You can add, edit, hide or delete lessons there, and rename or delete their files. Hidden lessons are not shown to students, and the instructor cannot show a lesson that an admin has hidden.',
    link: { to: '/admin/content', label: 'Open content' },
  },
  {
    id: 'admin-courses',
    roles: ['admin'],
    question: 'Where do I see all courses?',
    keywords: ['course', 'all course', 'draft', 'published', 'statistic', 'number'],
    text: 'Courses lists every course on the site, including drafts. The Control panel shows totals for teachers, students, courses and enrollments.',
    link: { to: '/admin/courses', label: 'Open courses' },
  },

  // Using the site
  {
    id: 'theme',
    roles: EVERYONE,
    question: 'How do I switch between dark and light?',
    keywords: ['dark', 'light', 'theme', 'dark mode', 'light mode', 'color', 'colour'],
    text: 'Use the sun or moon button in the bar at the top of every page.',
  },
  {
    id: 'tour',
    roles: EVERYONE,
    question: 'Can I see the page tour again?',
    keywords: ['tour', 'tutorial', 'guide', 'how use', 'walkthrough', 'how page work'],
    text: 'Yes. Choose the "?" button in the top bar to replay the tour of the page you are on.',
  },
  {
    id: 'log-out',
    roles: ['student', 'teacher', 'admin'],
    question: 'How do I log out?',
    keywords: ['log out', 'logout', 'sign out'],
    text: 'On your own pages, open the menu with your name at the top right and choose "Log out". On the home page and other public pages, "Log out" is in the main menu.',
  },
  {
    id: 'about-bot',
    roles: EVERYONE,
    question: 'What can you help with?',
    keywords: ['who you', 'what you', 'are you ai', 'robot', 'fox', 'help', 'hello', 'hi', 'hey'],
    text: 'I am the NexLern help fox. I have ready-made answers about using this site, such as courses, lessons, quizzes and accounts. I cannot see your account or answer questions about lesson topics.',
  },
];

const QUICK_QUESTIONS = {
  guest: ['enroll-guest', 'create-account', 'become-instructor', 'certificate-guest'],
  student: ['enroll-student', 'complete-lesson', 'assignment-student', 'certificate-student'],
  teacher: ['create-course', 'add-lesson', 'grade-teacher', 'certificate-teacher'],
  admin: ['approve-teacher', 'manage-content', 'block-student', 'admin-courses'],
};

const ROLE_NAMES = {
  guest: 'people without an account',
  student: 'students',
  teacher: 'instructors',
  admin: 'admins',
};

const UNKNOWN =
  'I do not know the answer to that. I only know how to use NexLern. Try other words, or pick one of these questions.';

// Different spellings and forms of the same word.
const SAME_WORDS = {
  enrol: 'enroll', enrolled: 'enroll', enrolling: 'enroll', enrollment: 'enroll', joining: 'join', signin: 'login',
  approved: 'approve', approving: 'approve', blocked: 'block', completed: 'complete', completing: 'complete',
  finished: 'finish', graded: 'grade', hiding: 'hide', published: 'publish', publishing: 'publish',
  submitted: 'submit', submitting: 'submit', teaching: 'teach', uploading: 'upload', uploaded: 'upload',
  using: 'use', works: 'work', forgotten: 'forgot', forget: 'forgot', creating: 'add', create: 'add', created: 'add', new: 'add', adding: 'add',
  deleting: 'delete', deleted: 'delete', remove: 'delete', removing: 'delete', erase: 'delete', leaving: 'leave',
  edit: 'change', editing: 'change', update: 'change', modify: 'change', rename: 'change', renaming: 'change',
  changing: 'change', reorder: 'move', reordering: 'move', rearrange: 'move', moving: 'move', sort: 'move',
  taking: 'take', quizzes: 'quiz', videos: 'video', issuing: 'issue', suspend: 'block',
};

const normalizeWord = (word) => {
  if (SAME_WORDS[word]) return SAME_WORDS[word];
  const singular = word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
  return SAME_WORDS[singular] ?? singular;
};

const toWords = (text) => (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).map(normalizeWord);

// Words that say nothing about the topic of a question.
const FILLER = new Set(
  toWords(
    `a an and any are as at be before but by can cannot could did do does find for from get go happen have help
    here how i if in into is it its make me my need nexlern no not of on one or our out page please s see should
    site some someone t than that the their them then there they this to too use using want was way we website
    what when where which who why will with work would you your`
  )
);

// An answer about a lesson is wrong for "delete a lesson" unless it deals with deleting.
const ACTIONS = ['add', 'delete', 'change', 'move', 'hide', 'publish', 'approve', 'block', 'leave'];

/** Longer phrases are more specific, so they count for more. */
function scoreOf(answer, words) {
  return answer.keywords.reduce((total, keyword) => {
    const needed = toWords(keyword);
    return needed.every((word) => words.has(word)) ? total + needed.length ** 2 : total;
  }, 0);
}

/** How much of the question the answer deals with, from 0 to 1. */
function coverageOf(answer, words) {
  const known = new Set(toWords([answer.question, ...answer.keywords].join(' ')));
  if (ACTIONS.some((action) => words.has(action) && !known.has(action))) return 0;
  const topic = [...words].filter((word) => !FILLER.has(word));
  return topic.length === 0 ? 1 : topic.filter((word) => known.has(word)).length / topic.length;
}

function bestMatch(answers, words, isCovered) {
  let best = null;
  let bestScore = 0;
  answers.forEach((answer) => {
    const score = scoreOf(answer, words);
    if (score > bestScore && isCovered(coverageOf(answer, words))) {
      best = answer;
      bestScore = score;
    }
  });
  return best;
}

const isMostlyCovered = (coverage) => coverage > 0.5;
// An answer for another role is offered only when it deals with the whole question.
const isFullyCovered = (coverage) => coverage === 1;

export const quickQuestions = (role) =>
  QUICK_QUESTIONS[role].map((id) => ANSWERS.find((answer) => answer.id === id));

/** The reply to a question that was picked from the list. */
export const replyWith = ({ text, link }, role) => ({
  text,
  link: link?.guestOnly && role !== 'guest' ? undefined : link,
});

/** Finds the reply to a typed question: { text, link? }. */
export function findAnswer(question, role) {
  const words = new Set(toWords(question));
  const own = bestMatch(ANSWERS.filter(({ roles }) => roles.includes(role)), words, isMostlyCovered);
  if (own) return replyWith(own, role);

  // Someone with an account is told about other accounts before anything meant for visitors.
  const others = ANSWERS.filter(({ roles }) => !roles.includes(role));
  const other =
    bestMatch(others.filter(({ roles }) => !roles.includes('guest')), words, isFullyCovered) ??
    bestMatch(others, words, isFullyCovered);
  // The link would lead to a page this visitor cannot open.
  if (other) return { text: `This is for ${ROLE_NAMES[other.roles[0]]}. ${other.text}` };
  return { text: UNKNOWN };
}
