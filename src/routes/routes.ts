import { Router } from "express";
import { authRouther } from "../modules/auth/auth.route.js";
import { redisDemo } from "../modules/redis/redis-demo.js";

const routes: Router = Router();

const modulesRoute = [
  {
    path: "/auth",
    route: authRouther,
  },
  // {
  //     path: 'register',
  //     route: authRegister
  // },
    {
      path: '/redis-demo',
      route: redisDemo
  }
];

modulesRoute.forEach((route) => routes.use(route.path, route.route));
export default routes;
