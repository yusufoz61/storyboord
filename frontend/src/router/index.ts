import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import HomeView from '../views/HomeView.vue'

declare module 'vue-router' {
    interface RouteMeta {
        tagline?: string
    }
}

export const routes: RouteRecordRaw[] = [
    {
        path: '/',
        name: 'home',
        component: HomeView,
        meta: { tagline: 'A notebook for your next film' },
    },
    {
        path: '/account',
        name: 'account',
        component: () => import('../views/AccountView.vue'),
        meta: { tagline: 'Account · optional' },
    },
    {
        path: '/stories/new',
        name: 'new-story',
        component: () => import('../views/NewStoryView.vue'),
        meta: { tagline: 'New story' },
    },
]

export default createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
})