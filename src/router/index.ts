import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useProfileStore } from '@/stores/profile'
import HomeView from '../views/HomeView.vue'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    requiresTeacher?: boolean
    title?: string
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      path: '/home',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
    },
    {
      path: '/signup',
      name: 'signup',
      component: () => import('../views/SignUpView.vue'),
    },
    {
      path: '/dashboard',
      component: () => import('../layouts/AuthenticatedLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'dashboard',
          component: () => import('../views/DashboardView.vue'),
          meta: { title: 'Overview' },
        },
        {
          path: 'book',
          name: 'booking',
          component: () => import('../views/BookingView.vue'),
          meta: { title: 'Book a lesson' },
        },
        {
          path: 'appointments',
          name: 'appointments',
          component: () => import('../views/MyAppointmentsView.vue'),
          meta: { title: 'My appointments' },
        },
        {
          path: 'admin/availability',
          name: 'teacher-availability',
          component: () => import('../views/TeacherAvailabilityView.vue'),
          meta: { title: 'Weekly availability', requiresTeacher: true },
        },
        {
          path: 'admin/time-off',
          name: 'teacher-time-off',
          component: () => import('../views/TeacherTimeOffView.vue'),
          meta: { title: 'Time off', requiresTeacher: true },
        },
        {
          path: 'admin/appointments',
          name: 'teacher-appointments',
          component: () => import('../views/TeacherAppointmentsView.vue'),
          meta: { title: 'Manage appointments', requiresTeacher: true },
        },
        {
          path: 'admin/students',
          name: 'teacher-students',
          component: () => import('../views/TeacherStudentsView.vue'),
          meta: { title: 'Students', requiresTeacher: true },
        },
        {
          path: 'admin/students/:studentId',
          name: 'teacher-student-detail',
          component: () => import('../views/TeacherStudentDetailView.vue'),
          meta: { title: 'Student details', requiresTeacher: true },
        },
      ],
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/403',
      name: 'forbidden',
      component: () => import('../views/ForbiddenView.vue'),
      meta: { title: 'Access denied' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
      meta: { title: 'Page not found' },
    },
  ],
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }

    return { top: 0 }
  },
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  await authStore.initialize()

  if (to.meta.requiresAuth && !authStore.session) {
    return { name: 'login' }
  }

  if (to.meta.requiresTeacher) {
    const profileStore = useProfileStore()
    if (!profileStore.profile) await profileStore.fetchMine()
    if (profileStore.profile?.role !== 'teacher') return { name: 'forbidden' }
  }

  if ((to.name === 'login' || to.name === 'signup') && authStore.session) {
    return { name: 'dashboard' }
  }
})

export default router
