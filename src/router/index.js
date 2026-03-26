import { createRouter, createWebHistory } from 'vue-router'
import { auth } from '../firebase'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/RegisterView.vue')
  },
  {
    path: '/polls',
    name: 'Polls',
    component: () => import('../views/PollsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/event/:id',
    name: 'EventDetail',
    component: () => import('../views/EventDetailView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'AdminClub',
    component: () => import('../views/AdminClubView.vue'),
    meta: { requiresAuth: true, requiresClub: true }
  },
  {
    path: '/create-event',
    name: 'CreateEvent',
    component: () => import('../views/CreateEventView.vue'),
    meta: { requiresAuth: true, requiresClub: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const user = auth.currentUser;
  
  if (to.meta.requiresAuth && !user) {
    next('/login');
  } else {
    next();
  }
})

export default router
