export const NAVIGATION = {
  student: [
    { to: '/student/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { to: '/student/courses', label: 'Browse courses', icon: 'book' },
    { to: '/student/progress', label: 'Progress', icon: 'chart' },
    { to: '/student/certificates', label: 'Certificates', icon: 'award' },
    { to: '/student/profile', label: 'Profile', icon: 'user' },
  ],
  teacher: [
    { to: '/teacher/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { to: '/teacher/courses', label: 'My courses', icon: 'book' },
    { to: '/teacher/media', label: 'Media library', icon: 'folder' },
    { to: '/teacher/profile', label: 'Profile', icon: 'user' },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Control panel', icon: 'dashboard' },
    { to: '/admin/teachers', label: 'Teachers', icon: 'users' },
    { to: '/admin/students', label: 'Students', icon: 'user' },
    { to: '/admin/courses', label: 'Courses', icon: 'book' },
    { to: '/admin/content', label: 'Content', icon: 'layers' },
  ],
};

export const PROFILE_PATHS = {
  student: '/student/profile',
  teacher: '/teacher/profile',
};
