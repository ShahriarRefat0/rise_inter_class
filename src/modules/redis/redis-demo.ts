import { Request, Response, Router } from "express";
import { redisClient } from "../../config/redis.config.js";
import { ApiResponse } from "../../utils/apiResonse.js";
import { AppError } from "../../utils/ApiError.js";

const router: Router = Router();

// 1. SET (String / JSON permanently)
router.post("/set", async (req: Request, res: Response) => {
  const { key, value } = req.body;

  await redisClient.set(key, JSON.stringify(value));

//   res.status(200).json(
//     new ApiResponse(200, { key, value }, `Saved '${key}' permanently.`)
//   );
res.json({
    success:true,
    message: "data get successfully."
})
});

// 2. GET (Retrieve & parse JSON)
router.get("/get/:key", async (req: Request, res: Response) => {
  const { key } = req.params;

  const data = await redisClient.get(key as string);

  if (!data) {
    throw new AppError(404, "key not found or expired");
  }

//   res.status(200).json(
//     new ApiResponse(200, JSON.parse(data), "Data retrieved successfully.")
//   );

res.json({
    success:true,
    message: "data get successfully."
})
});

// 3. SET WITH TTL (Auto-expire — great for OTPs & temporary cache)
router.post("/set-ttl", async (req: Request, res: Response) => {
  const { key, value, seconds = 120 } = req.body;

  await redisClient.set(key, JSON.stringify(value), { EX: Number(seconds) });

//   res.status(200).json(
//     new ApiResponse(200, { key, expiresIn: `${seconds}s` }, `Saved '${key}' for ${seconds} seconds.`)
//   );

res.json({
    success:true,
    message: "(Saved for 60 sec)"
})
});

// 4. CHECK REMAINING TTL (Throws 404 if key is missing or expired)
router.get("/ttl/:key", async (req: Request, res: Response) => {
  const { key } = req.params;

  const remainingSeconds = await redisClient.ttl(key as string);

  console.log(remainingSeconds)
  // -2 means the key does not exist or has already expired
  if (remainingSeconds === -2) {
    throw new AppError(404, "key not found or expired");
  }

//   res.status(200).json(
//     new ApiResponse(200, { key, remainingSeconds }, "TTL fetched.")
//   );
res.json({
    success:true,
    message: "get ttl"
})

});



// 5. ATOMIC COUNTER (INCR — page views, post likes, rate limiting)
router.post("/views/:page", async (req: Request, res: Response) => {
  const { page } = req.params;
  const redisKey = `views:${page}`;

  const totalViews = await redisClient.incr(redisKey);

//   res.status(200).json(
//     new ApiResponse(200, { page, totalViews }, "View count incremented.")
//   );
});

// {
//     "name":"refat",
//     "age" : 21,
//     "email" : "email"
// }


// 6. HASH (Save & fetch structured object fields)
router.post("/user-hash", async (req: Request, res: Response) => {
  const { userId, name, role, email } = req.body;
  const redisKey = `user:${userId}`;

  await redisClient.hSet(redisKey, { name, role, email });
  const savedUser = await redisClient.hGetAll(redisKey);

//   res.status(200).json(
//     new ApiResponse(200, savedUser, "User hash saved.")
//   );

res.json({
    success:true,
    message: savedUser
})
});

router.get("/user-hash/:userId", async (req: Request, res: Response) => {
  const { userId } = req.params;
  const redisKey = `user:${userId}`;

  const user = await redisClient.hGetAll(redisKey);

  // hGetAll returns {} when the hash key doesn't exist
  if (!Object.keys(user).length) {
    throw new AppError(404, "key not found or expired");
  }

//   res.status(200).json(
//     new ApiResponse(200, user, "User hash retrieved.")
//   );

res.json({
    success:true,
    message: user
})
});

// 7. LIST (Recent activity feed / simple queue)
router.post("/logs", async (req: Request, res: Response) => {
  const { action } = req.body;
  const redisKey = "activity:logs";

  await redisClient.lPush(redisKey, `${new Date().toISOString()} - ${action}`);
  await redisClient.lTrim(redisKey, 0, 9);

  const recentLogs = await redisClient.lRange(redisKey, 0, -1);

//   res.status(200).json(
//     new ApiResponse(200, recentLogs, "Activity logged.")
//   );

res.json({
    success:true,
    message: "Add log"
})
});

// 8. SET (Unique items — e.g., online users or post likers)
router.post("/likes/:postId", async (req: Request, res: Response) => {
  const { postId } = req.params;
  const { userId } = req.body;
  const redisKey = `post:${postId}:likes`;

  await redisClient.sAdd(redisKey, String(userId));
  const totalLikes = await redisClient.sCard(redisKey);
  const likedBy = await redisClient.sMembers(redisKey);

//   res.status(200).json(
//     new ApiResponse(200, { totalLikes, likedBy }, "Like recorded.")
//   );
});

// 9. DELETE (Cache invalidation)
router.delete("/delete/:key", async (req: Request, res: Response) => {
  const { key } = req.params;

  const deletedCount = await redisClient.del(key as string);

  if (!deletedCount) {
    throw new AppError(404, "key not found or expired");
  }

//   res.status(200).json(
//     new ApiResponse(200, { key, deleted: true }, `Deleted '${key}'.`)
//   );

res.json({
    success:true,
    message: "data get successfully."
})
});


// 1. LPUSH — Add student to the START (left) of the list
router.post("/students/left", async (req: Request, res: Response) => {
  const { name } = req.body;

  const length = await redisClient.lPush("student", name);

res.json({
    success:true,
    message: "item Listed on the left"
})
});

// 2. RPUSH — Add student to the END (right) of the list
router.post("/students/right", async (req: Request, res: Response) => {
  const { name } = req.body;

  const length = await redisClient.rPush("student", name);

res.json({
    success:true,
    message: "user"
})
});

// 3. LRANGE — Get all students from index 0 to -1 (last item)
router.get("/students", async (_req: Request, res: Response) => {
  const students = await redisClient.lRange("student", 0, -1);

res.json({
    success:true,
    message: "user"
})
});



// 1. LPOP — Remove from the START (left)
router.delete("/students/left", async (_req: Request, res: Response) => {
  const removed = await redisClient.lPop("student");

  if (!removed) {
    throw new AppError(404, "List is empty");
  }

  // res.status(200).json(
  //   // new ApiResponse(200, { removed }, `Removed '${removed}' from start.`)
  // );
});

// 2. RPOP — Remove from the END (right)
router.delete("/students/right", async (_req: Request, res: Response) => {
  const removed = await redisClient.rPop("student");

  if (!removed) {
    throw new AppError(404, "List is empty");
  }

  // res.status(200).json(
  //   new ApiResponse(200, { removed }, `Removed '${removed}' from end.`)
  // );
});

// 3. LREM — Remove a SPECIFIC value from the list
router.delete("/students/remove", async (req: Request, res: Response) => {
  const { name } = req.body;

  // count = 0 means remove ALL occurrences of `name`
  // count = 1 means remove only the first match from left
  const removedCount = await redisClient.lRem("student", 0, name);

  if (!removedCount) {
    throw new AppError(404, "key not found or expired");
  }

  // res.status(200).json(
  //   new ApiResponse(200, { name, removedCount }, `Removed '${name}' from list.`)
  // );
});

export const redisDemo = router;