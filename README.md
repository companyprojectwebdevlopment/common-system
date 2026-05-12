<<<<<<< HEAD
attendance-system/
│
├── server.js
├── app.js
├── package.json
│
├── 📁 config/
│   ├── db.js
│   ├── env.js
│   ├── redis.js
|   └── mail.js 
|
|
├── 📁 api/
│   └── v1/
│       ├── auth.api.js
│       ├── user.api.js
│       ├── attendance.api.js
│       ├── shift.api.js
│       ├── department.api.js
│
├── 📁 modules/   🔥 (main logic)
│   ├── auth/
│   │   ├── auth.controller.js
│   │   ├── auth.service.js
│   │   └── auth.model.js
│   │
│   ├── user/
│   │   ├── user.controller.js
│   │   ├── user.service.js
│   │   └── user.model.js
│   │
│   ├── attendance/
│   │   ├── attendance.controller.js
│   │   ├── attendance.service.js
│   │   └── attendance.model.js
│   │
│   ├── shift/
│   │   ├── shift.controller.js
│   │   ├── shift.service.js
│   │   └── shift.model.js
│   │
│   ├── department/
│   │   ├── department.controller.js
│   │   ├── department.service.js
│   │   └── department.model.js
│
├── 📁 middleware/
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   └── errorMiddleware.js
│
├── 📁 validators/
│   ├── auth.validator.js
│   ├── user.validator.js
│   └── attendance.validator.js
│
├── 📁 services/
│   └── common/
│       ├── response.service.js
│       └── calculation.service.js
│
├── 📁 database/
│   ├── schema.sql
│   └── seed.sql
│
├── 📁 logs/
│   └── app.log
│
├── 📁 public/
│
└── README.md




🔥 api/

👉 only  route handle  (clean API layer)

🔥 modules/

👉  logic  (controller + service + model)

🔥 config/

👉 DB, env, redis

🔥 middleware/

👉 auth, role protection

🔥 validators/

👉 request validation
=======
# common-system
this is common system
>>>>>>> e5027ccac34f3ba431f7eb4248ac4b08a5efb3cb
