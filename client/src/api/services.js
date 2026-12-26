import http from './http';

const toFormData = (field, file) => {
  const formData = new FormData();
  formData.append(field, file);
  return formData;
};

const uploadFile = (url, field, file, onProgress) =>
  http.post(url, toFormData(field, file), {
    onUploadProgress: ({ loaded, total }) => {
      if (onProgress && total) onProgress(Math.round((loaded / total) * 100));
    },
  });

const getFile = (url) => http.get(url, { responseType: 'blob' });

export const authAPI = {
  registerStudent: (data) => http.post('/auth/student/register', data),
  loginStudent: (data) => http.post('/auth/student/login', data),
  /** Pass FormData to include the optional `cv` file. */
  registerTeacher: (data) => http.post('/auth/teacher/register', data),
  loginTeacher: (data) => http.post('/auth/teacher/login', data),
  registerAdmin: (data) => http.post('/auth/admin/register', data),
  loginAdmin: (data) => http.post('/auth/admin/login', data),
};

export const coursesAPI = {
  /** `params`: { search, category, level } */
  getAllCourses: (params) => http.get('/courses', { params }),
  getCourseById: (courseId) => http.get(`/courses/${courseId}`),
  getTeacherCourses: () => http.get('/courses/teacher/my-courses'),
  getStudentCourses: () => http.get('/courses/student/my-courses'),
  createCourse: (data) => http.post('/courses', data),
  updateCourse: (courseId, data) => http.put(`/courses/${courseId}`, data),
  publishCourse: (courseId) => http.put(`/courses/${courseId}`, { Status: 'Published' }),
  unpublishCourse: (courseId) => http.put(`/courses/${courseId}`, { Status: 'Draft' }),
  deleteCourse: (courseId) => http.delete(`/courses/${courseId}`),
  uploadThumbnail: (courseId, file, onProgress) =>
    uploadFile(`/courses/${courseId}/thumbnail`, 'thumbnail', file, onProgress),

  getSections: (courseId) => http.get(`/courses/${courseId}/sections`),
  createSection: (courseId, data) => http.post(`/courses/${courseId}/sections`, data),
  updateSection: (courseId, sectionId, data) => http.put(`/courses/${courseId}/sections/${sectionId}`, data),
  deleteSection: (courseId, sectionId) => http.delete(`/courses/${courseId}/sections/${sectionId}`),
};

export const lessonsAPI = {
  getCourseLessons: (courseId) => http.get(`/courses/${courseId}/lessons`),
  getSectionLessons: (sectionId) => http.get(`/sections/${sectionId}/lessons`),
  getLessonById: (courseId, lessonId) => http.get(`/courses/${courseId}/lessons/${lessonId}`),
  createLesson: (sectionId, data) => http.post(`/sections/${sectionId}/lessons`, data),
  updateLesson: (sectionId, lessonId, data) => http.put(`/sections/${sectionId}/lessons/${lessonId}`, data),
  deleteLesson: (sectionId, lessonId) => http.delete(`/sections/${sectionId}/lessons/${lessonId}`),

  getVideos: (sectionId, lessonId) => http.get(`/sections/${sectionId}/lessons/${lessonId}/videos`),
  uploadVideo: (sectionId, lessonId, file, onProgress) =>
    uploadFile(`/sections/${sectionId}/lessons/${lessonId}/videos/upload`, 'video', file, onProgress),
  deleteVideo: (sectionId, lessonId, videoId) =>
    http.delete(`/sections/${sectionId}/lessons/${lessonId}/videos/${encodeURIComponent(videoId)}`),
  getDocuments: (sectionId, lessonId) => http.get(`/sections/${sectionId}/lessons/${lessonId}/documents`),
  uploadDocument: (sectionId, lessonId, file, onProgress) =>
    uploadFile(`/sections/${sectionId}/lessons/${lessonId}/documents/upload`, 'document', file, onProgress),
  deleteDocument: (sectionId, lessonId, docId) =>
    http.delete(`/sections/${sectionId}/lessons/${lessonId}/documents/${encodeURIComponent(docId)}`),
  /** Changes the name shown to students; the file keeps its extension. */
  renameDocument: (sectionId, lessonId, docId, fileName) =>
    http.patch(`/sections/${sectionId}/lessons/${lessonId}/documents/${encodeURIComponent(docId)}`, { fileName }),
  setVisibility: (courseId, lessonId, hidden) =>
    http.patch(`/courses/${courseId}/lessons/${lessonId}/visibility`, { hidden }),

  /** `data`: any of { Completed, LastPosition, TimeSpent } */
  updateProgress: (courseId, lessonId, data) =>
    http.put(`/courses/${courseId}/lessons/${lessonId}/progress`, data),

  getNotes: (courseId, lessonId) => http.get(`/courses/${courseId}/lessons/${lessonId}/notes`),
  /** `data`: { Content, VideoTimestamp? } */
  createNote: (courseId, lessonId, data) => http.post(`/courses/${courseId}/lessons/${lessonId}/notes`, data),
  updateNote: (courseId, lessonId, noteId, data) =>
    http.put(`/courses/${courseId}/lessons/${lessonId}/notes/${noteId}`, data),
  deleteNote: (courseId, lessonId, noteId) =>
    http.delete(`/courses/${courseId}/lessons/${lessonId}/notes/${noteId}`),
};

export const quizzesAPI = {
  getCourseQuizzes: (courseId) => http.get(`/courses/${courseId}/quizzes`),
  getQuizById: (quizId) => http.get(`/quizzes/${quizId}`),
  createQuiz: (courseId, data) => http.post(`/courses/${courseId}/quizzes`, data),
  updateQuiz: (quizId, data) => http.put(`/quizzes/${quizId}`, data),
  deleteQuiz: (quizId) => http.delete(`/quizzes/${quizId}`),
  /** `answers`: { [QuestionID]: 'A' | 'B' | 'C' | 'D' } */
  submitQuiz: (quizId, answers) => http.post(`/quizzes/${quizId}/submit`, { answers }),
  getAttempts: (quizId) => http.get(`/quizzes/${quizId}/attempts`),
};

export const questionsAPI = {
  getQuizQuestions: (courseId, quizId) => http.get(`/courses/${courseId}/quizzes/${quizId}/questions`),
  getQuestionsWithAnswerKey: (courseId, quizId) =>
    http.get(`/courses/${courseId}/quizzes/${quizId}/questions/answer-key`),
  getQuestionStats: (courseId, quizId) => http.get(`/courses/${courseId}/quizzes/${quizId}/questions/stats`),
  getQuestion: (courseId, questionId) => http.get(`/courses/${courseId}/questions/${questionId}`),
  createQuestion: (courseId, quizId, data) =>
    http.post(`/courses/${courseId}/quizzes/${quizId}/questions`, data),
  bulkCreateQuestions: (courseId, quizId, data) =>
    http.post(`/courses/${courseId}/quizzes/${quizId}/questions/bulk`, data),
  updateQuestion: (courseId, questionId, data) => http.put(`/courses/${courseId}/questions/${questionId}`, data),
  deleteQuestion: (courseId, questionId) => http.delete(`/courses/${courseId}/questions/${questionId}`),
};

export const assignmentsAPI = {
  getCourseAssignments: (courseId) => http.get(`/courses/${courseId}/assignments`),
  getAssignmentById: (assignmentId) => http.get(`/assignments/${assignmentId}`),
  getAssignmentStats: (assignmentId) => http.get(`/assignments/${assignmentId}/stats`),
  createAssignment: (courseId, data) => http.post(`/courses/${courseId}/assignments`, data),
  updateAssignment: (assignmentId, data) => http.put(`/assignments/${assignmentId}`, data),
  deleteAssignment: (assignmentId) => http.delete(`/assignments/${assignmentId}`),
  /** Pass FormData with a `submission` file, or { SubmissionText, SubmissionLink }. */
  submitAssignment: (assignmentId, data) => http.post(`/assignments/${assignmentId}/submit`, data),
  getSubmissions: (assignmentId) => http.get(`/assignments/${assignmentId}/submissions`),
  getSubmissionById: (submissionId) => http.get(`/assignments/submissions/${submissionId}`),
  getSubmissionFile: (submissionId) => getFile(`/assignments/submissions/${submissionId}/file`),
  /** `data`: { MarksObtained, Feedback } */
  gradeSubmission: (submissionId, data) => http.put(`/assignments/submissions/${submissionId}/grade`, data),
};

export const enrollmentsAPI = {
  enrollInCourse: (courseId) => http.post(`/enrollments/courses/${courseId}`),
  getMyEnrollments: () => http.get('/enrollments/my-enrollments'),
  getEnrollmentById: (enrollmentId) => http.get(`/enrollments/${enrollmentId}`),
  getEnrollmentProgress: (enrollmentId) => http.get(`/enrollments/${enrollmentId}/progress`),
  unenroll: (enrollmentId) => http.delete(`/enrollments/${enrollmentId}`),
  getCourseStudents: (courseId) => http.get(`/enrollments/courses/${courseId}/students`),
  getCourseStats: (courseId) => http.get(`/enrollments/courses/${courseId}/stats`),
  issueCertificate: (enrollmentId) => http.post(`/enrollments/${enrollmentId}/certificate`),
};

export const progressAPI = {
  getCourseProgress: (courseId) => http.get(`/progress/course/${courseId}`),
  getStudentAnalytics: () => http.get('/progress/student/analytics'),
  /** `days`: 30 or 90 */
  getStudentCharts: (days) => http.get('/progress/student/charts', { params: { days } }),
  getInstructorAnalytics: () => http.get('/progress/instructor/analytics'),
  getCourseEnrollmentProgress: (courseId) => http.get(`/progress/course/${courseId}/enrollments`),
};

export const activityAPI = {
  getMyActivities: () => http.get('/activities/student/activities'),
  getMySummary: () => http.get('/activities/student/activity-summary'),
  getCourseActivities: (courseId) => http.get(`/activities/courses/${courseId}/activities`),
  getCourseActivityStats: (courseId) => http.get(`/activities/courses/${courseId}/activities/stats`),
  logActivity: (courseId, data) => http.post(`/activities/courses/${courseId}/activities/log`, data),
  getLessonHistory: (courseId, lessonId) =>
    http.get(`/activities/courses/${courseId}/lessons/${lessonId}/activity-history`),
  getClassActivity: (courseId) => http.get(`/activities/courses/${courseId}/class-activity`),
  deleteActivity: (logId) => http.delete(`/activities/${logId}`),
};

export const studentAPI = {
  getProfile: () => http.get('/student/profile'),
  updateProfile: (data) => http.put('/student/profile', data),
  /** `data`: { currentPassword, newPassword } */
  changePassword: (data) => http.put('/student/password', data),
  getCourses: () => http.get('/student/courses'),
  getProgress: () => http.get('/student/progress'),
  getCertificates: () => http.get('/student/certificates'),
  getActivity: () => http.get('/student/activity'),
};

export const teacherAPI = {
  getProfile: () => http.get('/teacher/profile'),
  updateProfile: (data) => http.put('/teacher/profile', data),
  /** `data`: { currentPassword, newPassword } */
  changePassword: (data) => http.put('/teacher/password', data),
  uploadCV: (file, onProgress) => uploadFile('/teacher/cv/upload', 'cv', file, onProgress),
  getCV: (teacherId) => http.get(`/teacher/cv/${teacherId}`),
  getCVFile: () => getFile('/teacher/cv/file'),
  getCourses: () => http.get('/teacher/courses'),
  getStats: () => http.get('/teacher/stats'),
  getEnrollments: () => http.get('/teacher/enrollments'),
  /** `params`: { search, source, page, limit } */
  getMedia: (params) => http.get('/teacher/media', { params }),
};

export const adminAPI = {
  getStatistics: () => http.get('/admin/statistics'),
  getAllTeachers: () => http.get('/admin/teachers'),
  getPendingTeachers: () => http.get('/admin/teachers/pending'),
  getTeacherDetails: (teacherId) => http.get(`/admin/teachers/${teacherId}/details`),
  getTeacherCVFile: (teacherId) => getFile(`/admin/teachers/${teacherId}/cv/file`),
  approveTeacher: (teacherId) => http.patch(`/admin/teachers/${teacherId}/approve`),
  rejectTeacher: (teacherId, reason) => http.patch(`/admin/teachers/${teacherId}/reject`, { reason }),
  getAllStudents: () => http.get('/admin/students'),
  getStudentDetails: (studentId) => http.get(`/admin/students/${studentId}/details`),
  /** `status`: 'Active' | 'Blocked' */
  setStudentStatus: (studentId, status) => http.patch(`/admin/students/${studentId}/status`, { status }),
  getAllCourses: () => http.get('/admin/courses'),
  /** `params`: { search, source, page, limit } */
  getContent: (params) => http.get('/admin/content', { params }),
};
