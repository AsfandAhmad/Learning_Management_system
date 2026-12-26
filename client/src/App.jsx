import { lazy, useEffect } from 'react';
import { Navigate, Outlet, Route, RouterProvider, createBrowserRouter, createRoutesFromElements } from 'react-router-dom';
import GuestRoute from './components/GuestRoute';
import ProtectedRoute from './components/ProtectedRoute';
import Backdrop from './components/effects/Backdrop';
import DashboardLayout from './components/layout/DashboardLayout';
import PublicLayout from './components/layout/PublicLayout';
import TourProvider from './components/tour/TourProvider';
import AuthProvider from './context/AuthProvider';
import ToastProvider from './context/ToastProvider';
import { usePageVisible } from './hooks/useMotion';

const Landing = lazy(() => import('./pages/public/Landing'));
const CourseCatalog = lazy(() => import('./pages/public/CourseCatalog'));
const CoursePreview = lazy(() => import('./pages/public/CoursePreview'));
const StudentLogin = lazy(() => import('./pages/public/StudentLogin'));
const StudentRegister = lazy(() => import('./pages/public/StudentRegister'));
const InstructorLogin = lazy(() => import('./pages/public/InstructorLogin'));
const InstructorRegister = lazy(() => import('./pages/public/InstructorRegister'));
const AdminLogin = lazy(() => import('./pages/public/AdminLogin'));
const About = lazy(() => import('./pages/public/About'));
const Privacy = lazy(() => import('./pages/public/Privacy'));
const Terms = lazy(() => import('./pages/public/Terms'));
const NotFound = lazy(() => import('./pages/public/NotFound'));

const StudentDashboard = lazy(() => import('./pages/student/Dashboard'));
const BrowseCourses = lazy(() => import('./pages/student/BrowseCourses'));
const CourseDetail = lazy(() => import('./pages/student/CourseDetail'));
const LessonViewer = lazy(() => import('./pages/student/LessonViewer'));
const QuizAttempt = lazy(() => import('./pages/student/QuizAttempt'));
const AssignmentSubmission = lazy(() => import('./pages/student/AssignmentSubmission'));
const Progress = lazy(() => import('./pages/student/Progress'));
const Certificates = lazy(() => import('./pages/student/Certificates'));
const StudentProfile = lazy(() => import('./pages/student/Profile'));

const TeacherDashboard = lazy(() => import('./pages/teacher/Dashboard'));
const TeacherCourses = lazy(() => import('./pages/teacher/Courses'));
const CourseBuilder = lazy(() => import('./pages/teacher/CourseBuilder'));
const Submissions = lazy(() => import('./pages/teacher/Submissions'));
const MediaLibrary = lazy(() => import('./pages/teacher/MediaLibrary'));
const TeacherAddLesson = lazy(() => import('./pages/teacher/AddLesson'));
const TeacherProfile = lazy(() => import('./pages/teacher/Profile'));

const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminTeachers = lazy(() => import('./pages/admin/Teachers'));
const AdminStudents = lazy(() => import('./pages/admin/Students'));
const AdminCourses = lazy(() => import('./pages/admin/Courses'));
const AdminContent = lazy(() => import('./pages/admin/Content'));
const AdminAddLesson = lazy(() => import('./pages/admin/AddLesson'));

const dashboardFor = (role) => (
  <ProtectedRoute allowedRoles={[role]}>
    <DashboardLayout />
  </ProtectedRoute>
);

function Root() {
  const isVisible = usePageVisible();

  // index.css pauses every CSS animation while this is set.
  useEffect(() => {
    document.documentElement.toggleAttribute('data-tab-hidden', !isVisible);
  }, [isVisible]);

  return (
    <>
      <Backdrop />
      <AuthProvider>
        <ToastProvider>
          <TourProvider>
            <Outlet />
          </TourProvider>
        </ToastProvider>
      </AuthProvider>
    </>
  );
}

// A data router, because useUnsavedPage needs to be able to hold back a navigation.
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<Root />}>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/courses" element={<CourseCatalog />} />
        <Route path="/courses/:courseId" element={<CoursePreview />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route element={<GuestRoute />}>
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/student/register" element={<StudentRegister />} />
          <Route path="/instructor/login" element={<InstructorLogin />} />
          <Route path="/instructor/register" element={<InstructorRegister />} />
          <Route path="/admin/login" element={<AdminLogin />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/student" element={dashboardFor('student')}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="courses" element={<BrowseCourses />} />
        <Route path="course/:courseId" element={<CourseDetail />} />
        <Route path="course/:courseId/lesson/:lessonId" element={<LessonViewer />} />
        <Route path="course/:courseId/quiz/:quizId" element={<QuizAttempt />} />
        <Route path="course/:courseId/assignment/:assignmentId" element={<AssignmentSubmission />} />
        <Route path="progress" element={<Progress />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="profile" element={<StudentProfile />} />
      </Route>

      <Route path="/teacher" element={dashboardFor('teacher')}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<TeacherDashboard />} />
        <Route path="courses" element={<TeacherCourses />} />
        <Route path="courses/:courseId" element={<CourseBuilder />} />
        <Route path="courses/:courseId/assignments/:assignmentId/submissions" element={<Submissions />} />
        <Route path="lessons/new" element={<TeacherAddLesson />} />
        <Route path="media" element={<MediaLibrary />} />
        <Route path="profile" element={<TeacherProfile />} />
      </Route>

      <Route path="/admin" element={dashboardFor('admin')}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="teachers" element={<AdminTeachers />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="content" element={<AdminContent />} />
        <Route path="content/new" element={<AdminAddLesson />} />
      </Route>
    </Route>
  )
);

export default function App() {
  return <RouterProvider router={router} />;
}
