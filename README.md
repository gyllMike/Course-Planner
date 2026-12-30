# Course Planner

Course Planner helps students track their courses, credits, requirements and grades. A student can add a course while results are pending, then record a grade without re-entering the course details.

**Beta 0.1 · Milestone 3 is underway.** Students can register, sign in, add and search their own courses, view course details and edit their profiles. The interface supports English and Simplified Chinese.

[Getting started](#getting-started) · [Checks and tests](#checks-and-tests) · [Roadmap](#roadmap) · [Account API](#account-api) · [Personal course API](#personal-course-api)

## Getting started

Use Node.js 22.13+ on the 22.x line or Node.js 24 with npm. The frontend and backend each have their own dependencies. Start each command block from the repository root in a separate terminal. Run `npm ci` on first setup and whenever the corresponding lockfile changes.

### Frontend

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite, usually [http://localhost:5173](http://localhost:5173). Start the backend below before signing in. Vite forwards `/v1` requests to the API on port 3000.

**Create an account** opens `/register` in a new tab. Registration signs you in there. Refreshing the tab restores the session from `sessionStorage`. Use **Log out** to invalidate the session.

After signing in, start with the **Guide** or use the navigation bar.

- **My courses** opens the add form when your list is empty. Enter a course code, name and credits. Leave the grade blank for pending results. Search by code or name and open a course card to read its description and requirements.
- **Profile** lets you edit your name, email, school, program and age. Sign in with the new address after changing your email.

### Backend

```sh
cd backend
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The server should return `{"message":"Course Planner API"}`.

To try the API, [register a student](#register-a-student) and copy the returned `controlUserSessionId` into the request header of the same name. A new student's first call to `GET /v1/admin/courses/list` returns `{"courses":[]}`.

## Checks and tests

Run each command in the directory shown.

| Directory | Command | Purpose |
| --- | --- | --- |
| `frontend/` | `npm run lint` | Check the frontend with ESLint |
| `frontend/` | `npm run build` | Type-check and build the site into `dist/` |
| `frontend/` | `npm run preview` | Serve the latest local build after running `npm run build` |
| `backend/` | `npx tsc --noEmit` | Type-check the backend |

> [!WARNING]
> Back up any records you want to keep before running backend tests. They reset `backend/database.json` before each case.

Keep the backend running for the HTTP integration tests. In another terminal, start from the repository root and run:

```sh
cd backend
npm test
```

Vitest runs the test files sequentially because they share the same JSON file. The suite covers authentication, session handling, course ownership, validation and partial updates.

## Roadmap

| Milestone | Scope | Status |
| --- | --- | --- |
| 1 | Student accounts, authentication and sessions | Complete |
| 2 | Personal course management | Complete |
| 3 | React frontend and API integration | In progress |
| 4 | Study plans organised by academic year and term | Planned |
| 5 | Shared course catalogue, search and review | Planned |
| 6 | Database migration and backend architecture | Planned |
| 7 | CI/CD, deployment and end-to-end testing | Planned |

### Milestone 3 progress

- [x] Set up React, TypeScript and Vite.
- [x] Connect registration, login, profile viewing, profile editing and logout to the API.
- [x] Add a bilingual guide and navigation for signed-in students.
- [x] Load, create, search and view personal courses.
- [ ] Add course editing and deletion to the interface.
- [ ] Test the interface and adapt the layout for smaller screens.

The first study planner will let students assign courses to terms, move or remove them, and reopen their saved plan later.

## Project structure

```text
Course-Planner/
├── frontend/
│   ├── index.html           # HTML entry point
│   ├── src/
│   │   ├── main.tsx         # Mounts React in the page
│   │   ├── App.tsx          # Root component
│   │   ├── Workspace.tsx    # Guide and signed-in pages
│   │   ├── AuthForm.tsx     # Login, registration and profile forms
│   │   ├── Courses.tsx      # Course cards, search and details
│   │   ├── CourseForm.tsx   # Course creation
│   │   ├── api.ts           # Shared HTTP requests and errors
│   │   ├── auth.ts          # Account API requests
│   │   ├── courseApi.ts     # Course API requests
│   │   ├── practice/        # Original exercises with sample course data
│   │   ├── App.css          # Component styles
│   │   └── index.css        # Global styles
│   └── vite.config.ts       # React plugin and local API proxy
├── backend/
│   ├── src/
│   │   ├── server.ts        # Express routes and error handling
│   │   ├── auth.ts          # Accounts, bcrypt passwords and UUID sessions
│   │   ├── course.ts        # Course operations and ownership checks
│   │   ├── dataStore.ts     # Data types and local JSON storage
│   │   ├── helper.ts        # Validation and ID helpers
│   │   └── requestHelpers.ts
│   └── test/                # Vitest unit and HTTP integration tests
└── README.md
```

## Account API

All paths below use `http://localhost:3000` during local development. Registration and login return a session ID. Send it in the `controlUserSessionId` header for all other account and course requests. Logging out invalidates that session.

### Register a student

```http
POST /v1/admin/auth/register
Content-Type: application/json
```

Example request body:

```json
{
  "email": "z5678705@unsw.edu.au",
  "password": "abc123~!@",
  "nameFirst": "Alan",
  "nameLast": "Guo",
  "programName": "Computer Science",
  "age": 20,
  "school": "UNSW"
}
```

`school` is required and must contain 2–50 characters, using only English letters, spaces, apostrophes and hyphens.

Successful response:

```json
{
  "controlUserSessionId": "generated-session-uuid"
}
```

### Log in

```http
POST /v1/admin/auth/login
Content-Type: application/json
```

Example request body:

```json
{
  "email": "z5678705@unsw.edu.au",
  "password": "abc123~!@"
}
```

Successful response:

```json
{
  "controlUserSessionId": "generated-session-uuid"
}
```

### Get student details

The profile editor uses `GET /v1/admin/studentuser/details?includeNameParts=true` to retrieve the original `nameFirst` and `nameLast` fields alongside `name`. The default response below keeps the combined name.

```http
GET /v1/admin/studentuser/details
controlUserSessionId: generated-session-uuid
```

Successful response:

```json
{
  "user": {
    "studentId": 1,
    "name": "Alan Guo",
    "school": "UNSW",
    "age": 20,
    "email": "z5678705@unsw.edu.au",
    "programName": "Computer Science",
    "numSuccessfulLogins": 1,
    "numFailedPasswordsSinceLastLogin": 0
  }
}
```

### Update student details

```http
PUT /v1/admin/studentuser/details
Content-Type: application/json
controlUserSessionId: generated-session-uuid
```

Example request body:

```json
{
  "email": "z5567980@unsw.edu.au",
  "nameFirst": "Eric",
  "nameLast": "Wang",
  "age": 21,
  "programName": "Electrical Eng",
  "school": "University of Sydney"
}
```

`school` is required and follows the same validation rules as registration.

Successful response:

```json
{}
```

### Update student password

```http
PUT /v1/admin/studentuser/password
Content-Type: application/json
controlUserSessionId: generated-session-uuid
```

Example request body:

```json
{
  "oldPassword": "abc123~!@",
  "newPassword": "newPassword123!"
}
```

Successful response:

```json
{}
```

### Log out

```http
POST /v1/admin/auth/logout
controlUserSessionId: generated-session-uuid
```

Successful response:

```json
{}
```

Invalid authentication or student account requests return an error response with an appropriate HTTP status code:

```json
{
  "error": "Error description"
}
```

## Personal Course API

Send the `controlUserSessionId` returned by registration or login as a request header on every course request. The server uses it to identify the student. Send JSON bodies with `Content-Type: application/json` for POST and PATCH.

| Method | Path | Successful response (200) |
| --- | --- | --- |
| POST | `/v1/admin/courses/create` | Generated `courseId` |
| GET | `/v1/admin/courses/list` | `courses` array of summaries, empty for a new student |
| GET | `/v1/admin/courses/:courseId` | One object under `courses`, including description and requirements |
| PATCH | `/v1/admin/courses/:courseId` | `{}` |
| DELETE | `/v1/admin/courses/:courseId` | `{}` |

Course codes are unique per student, ignoring case. A pending grade is `null`. A grade of `0` is a recorded result.

### Create a course

Include all six fields. Use `null` for a pending grade and empty strings for notes you want to fill in later. The server generates the course ID and identifies the student from the session.

```json
{
  "courseName": "Data Structures and Algorithms",
  "courseCode": "comp2521",
  "courseCredit": 6,
  "finalGrade": null,
  "courseDescription": "Trees and graphs",
  "courseRequirement": "Complete COMP1511"
}
```

If the response is `{"courseId": 101}`, use `101` in place of `:courseId` in subsequent requests.

### List courses and view details

The list response shows the saved code in uppercase and omits the longer notes.

```json
{
  "courses": [
    {
      "courseId": 101,
      "courseCode": "COMP2521",
      "courseName": "Data Structures and Algorithms",
      "courseCredit": 6,
      "finalGrade": null
    }
  ]
}
```

Use `GET /v1/admin/courses/101` to read the full record, including `courseDescription` and `courseRequirement`.

### Record a grade or remove a course

Send one or more fields from the creation example. Omitted fields keep their values. If any field fails validation, the entire update is rejected. This request changes only the grade.

```http
PATCH /v1/admin/courses/101
controlUserSessionId: generated-session-uuid
Content-Type: application/json

{"finalGrade": 79}
```

To remove the record, send `DELETE /v1/admin/courses/101` with the same session header and no request body.

### Course errors

Errors use the same JSON format as the account API.

| Status | Examples |
| --- | --- |
| 400 | Invalid field, empty update, duplicate course code or grade outside 0–100 |
| 401 | Missing or invalid session, or the associated student no longer exists |
| 404 | The course does not exist or belongs to another student |

## Development approach

For each backend feature, update the data model and persistence as needed, implement the business logic and cover it with unit tests. Then expose the Express route, add a request helper and test the full HTTP flow.

When testing the course list, check both a pending grade and a recorded zero. A blank grade is sent as `null`, while `0` remains a numeric result.
