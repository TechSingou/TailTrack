import { createRouter, createWebHistory } from 'vue-router'
import Login from "../components/Login.vue";
import Signup from "../components/Signup.vue";
import NotFound from "@/components/NotFound.vue";

// lazy-loaded
const Dashboard = () => import("../components/Dashboard.vue")
const LogTable = () => import("../components/LogTable.vue")

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      component: Signup,
    },
    {
      path: "/login",
      component: Login,
    },
    {
      path: "/signup",
      component: Signup,
    },
    {
      path: "/dashboard",
      name: "dashboard",
      // lazy-loaded
      component: Dashboard,
    },
    { path: "/activity", component: LogTable },
    { path: "/:catchAll(.*)", component: NotFound }
  ],
})
router.beforeEach((to, from, next) => {
  const publicPages = ['/login', '/signup'];
  const authRequired = !publicPages.includes(to.path);
  const loggedIn = localStorage.getItem('user');

  // trying to access a restricted page + not logged in
  // redirect to login page
  if (authRequired && !loggedIn) {
    next('/login');
  } else {
    next();
  }
});
export default router
