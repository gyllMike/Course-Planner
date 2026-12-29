# Course Planner

Course Planner helps students keep a personal record of university courses, credits, requirements and grades. A student can add a course before results are released, record the grade later and update their notes without re-entering the other details.

[Getting started](#getting-started) · [Personal course API](#personal-course-api) · [Student accounts](#student-accounts) · [Tests](#running-tests)

## Project Status

| Milestone | Status | Features |
| --- | --- | --- |
| 1 · Student accounts | Complete | Registration, login, profile updates, password history and logout |
| 2 · Personal courses | Complete | Create, list, view, partially update and delete a student's own course records |
| Study planning | Planned | Search a shared catalogue and organise courses by academic year and term |
| Frontend | Planned | View and edit a study plan in the browser |

The current backend stores each student's courses separately. Two students can both add `COMP2521` and keep different grades, descriptions and requirements. A course code can appear only once in each student's list.

## MVP Scope

The first full study planner will let students find courses, assign them to a year and term, move or replace them, and reopen their saved plan. Future work may include reviewing student submissions for the shared catalogue, checking prerequisites, moving to a relational database, setting up CI/CD and deploying the app.

## Getting Started

Install Node.js 18 or later and npm. From the repository root, install the dependencies and start the development server.

```bash
cd backend
npm install
npm run dev
```

The API runs at `http://localhost:3000`. Use `GET /` to check that the server is responding.

### Start a session

[Register](#register-a-student) a student or [log in](#log-in) with an existing account. Both operations return a `controlUserSessionId`. Copy its value into the header of each protected request.

```http
controlUserSessionId: <session-id>
```

Send `Content-Type: application/json` with JSON request bodies. The server identifies the student from the session and assigns each new course its own numeric `courseId`. Leave both `studentId` and `courseId` out of course request bodies.

## API Endpoints

### Personal course API

All five endpoints require a session. Replace `:courseId` with the ID returned by the create or list endpoint. Successful requests return HTTP `200` and JSON.

| Method | Path | Function | Result |
| --- | --- | --- | --- |
| POST | `/v1/admin/courses/create` | `courseCreate` | New course ID |
| GET | `/v1/admin/courses/list` | `courseList` | Array of the student's course summaries |
| GET | `/v1/admin/courses/:courseId` | `courseInfo` | One course with its description and requirements |
| PATCH | `/v1/admin/courses/:courseId` | `courseInfoUpdate` | `{}` after saving the supplied fields |
| DELETE | `/v1/admin/courses/:courseId` | `courseRemove` | `{}` after removing the selected record |

The separate `GET /courses` route returns three hard-coded examples. Use `GET /v1/admin/courses/list` for saved personal records.

#### Course fields

Supply all six fields when creating a course. For a partial update, send at least one of these fields.

| Field | Type | Rules |
| --- | --- | --- |
| `courseName` | string | 1–40 characters after trimming. English letters, spaces, apostrophes and hyphens are allowed. |
| `courseCode` | string | 1–10 English letters or digits. Codes are stored in uppercase and must be unique per student. |
| `courseCredit` | number | A finite, non-negative value. Zero is valid. |
| `finalGrade` | number or `null` | A mark from 0 to 100 inclusive. Use `null` for an ungraded course. |
| `courseDescription` | string | Up to 300 characters. Use `""` for an empty description. |
| `courseRequirement` | string | Up to 300 characters of free text. Use `""` for no requirements. |

#### Example · Record a grade for COMP2521

**1. Create an ungraded course.** Start with a new account. The description and requirement below are sample notes.

```http
POST /v1/admin/courses/create
controlUserSessionId: <session-id>
Content-Type: application/json

{
  "courseName": "Data Structures and Algorithms",
  "courseCode": "comp2521",
  "courseCredit": 6,
  "finalGrade": null,
  "courseDescription": "Trees, graphs and sorting algorithms.",
  "courseRequirement": "Complete COMP1511 first."
}
```

The response contains the generated ID. Use your returned value in place of `180000001` below.

```json
{ "courseId": 180000001 }
```

**2. List your courses.** The list returns a `courses` array with summary fields. The code entered in lowercase now appears in uppercase.

```http
GET /v1/admin/courses/list
controlUserSessionId: <session-id>
```

```json
{
  "courses": [
    {
      "courseId": 180000001,
      "courseCode": "COMP2521",
      "courseName": "Data Structures and Algorithms",
      "courseCredit": 6,
      "finalGrade": null
    }
  ]
}
```

**3. Record the result.** Send the changed fields at the top level of the JSON body. The server keeps omitted fields unchanged and returns `{}`. If any field fails validation, the entire update is rejected.

```http
PATCH /v1/admin/courses/180000001
controlUserSessionId: <session-id>
Content-Type: application/json

{ "finalGrade": 79 }
```

To clear a recorded mark, send `{ "finalGrade": null }`. Sending `{ "finalGrade": 0 }` records a mark of zero.

**4. Check the saved details.** For a single course, the `courses` property holds one object. This response includes the description and requirements.

```http
GET /v1/admin/courses/180000001
controlUserSessionId: <session-id>
```

```json
{
  "courses": {
    "courseId": 180000001,
    "courseCode": "COMP2521",
    "courseName": "Data Structures and Algorithms",
    "courseCredit": 6,
    "finalGrade": 79,
    "courseDescription": "Trees, graphs and sorting algorithms.",
    "courseRequirement": "Complete COMP1511 first."
  }
}
```

**5. Remove the example course.** This request takes no body. It removes only the selected record and returns `{}`.

```http
DELETE /v1/admin/courses/180000001
controlUserSessionId: <session-id>
```

After the last course is removed, the list returns `{ "courses": [] }`. Repeating the DELETE immediately returns `404`.

#### Course errors

| Status | When it occurs |
| --- | --- |
| `400` | Invalid field value, duplicate course code, empty PATCH body, unknown PATCH field or an attempt to supply either ID in the body. PATCH and DELETE also reject path IDs that do not convert to safe integers. |
| `401` | The session is missing, invalid or logged out, or its student no longer exists. |
| `404` | The course does not exist or belongs to another student. |

Errors include a JSON `error` string. Adding `COMP2521` twice under one account returns HTTP `400` with this response.

```json
{ "error": "Course already exists" }
```

### Student accounts

Registration and login are public. Use the session header for every other account operation. The examples below use a fictional account.

#### Register a student

```http
POST /v1/admin/auth/register
Content-Type: application/json

{
  "email": "alex@example.com",
  "password": "ExamplePass42!",
  "nameFirst": "Alex",
  "nameLast": "Chen",
  "programName": "Computer Science",
  "age": 20,
  "school": "UNSW"
}
```

Use at least eight characters for the password, including a letter and a digit. The required `school` field accepts 2–50 English letters, spaces, apostrophes or hyphens.

Registration starts a session immediately.

```json
{ "controlUserSessionId": "<session-id>" }
```

#### Log in

```http
POST /v1/admin/auth/login
Content-Type: application/json

{
  "email": "alex@example.com",
  "password": "ExamplePass42!"
}
```

A successful login returns a new `controlUserSessionId` in the same format as registration.

#### Get student details

```http
GET /v1/admin/studentuser/details
controlUserSessionId: <session-id>
```

Immediately after registration, the profile looks like this.

```json
{
  "user": {
    "studentId": 180000000,
    "name": "Alex Chen",
    "school": "UNSW",
    "age": 20,
    "email": "alex@example.com",
    "programName": "Computer Science",
    "numSuccessfulLogins": 1,
    "numFailedPasswordsSinceLastLogin": 0
  }
}
```

#### Update student details

Send all six fields, including `school`, even if only the age has changed. The server applies the registration rules for `school` and returns `{}` on success.

```http
PUT /v1/admin/studentuser/details
controlUserSessionId: <session-id>
Content-Type: application/json

{
  "email": "alex@example.com",
  "nameFirst": "Alex",
  "nameLast": "Chen",
  "age": 21,
  "programName": "Computer Science",
  "school": "UNSW"
}
```

#### Update student password

Provide the current password and a new password. The server rejects previously used passwords and returns `{}` on success.

```http
PUT /v1/admin/studentuser/password
controlUserSessionId: <session-id>
Content-Type: application/json

{
  "oldPassword": "ExamplePass42!",
  "newPassword": "AnotherExample56!"
}
```

#### Log out

```http
POST /v1/admin/auth/logout
controlUserSessionId: <session-id>
```

Logout invalidates the supplied session and returns `{}`. Subsequent course requests using that session return `401`.

## Running Tests

> **Before running tests**, back up any local data you want to keep. Both test files reset `database.json` before each test, including student records, sessions and courses.

Keep `npm run dev` running in the first terminal. Open a second terminal at the repository root and run the tests and type check from the same backend directory.

```bash
cd backend
npm test
npx tsc --noEmit
```

To run only the course tests from `backend/`, use the following command.

```bash
npx vitest run test/course.test.ts
```

The course suite exercises all five functions and their HTTP routes. It checks student ownership, duplicate codes, failed updates that must preserve existing data and repeated deletion. The account suite covers registration, login, profile changes, password history and session invalidation.

## Tech Stack

- **Backend** · Node.js, TypeScript and Express
- **Accounts** · bcrypt for password hashing, UUIDs for session IDs and validator for email validation
- **Storage** · A local `database.json` file in the server's working directory
- **Testing** · Vitest and Node.js `fetch` for HTTP requests

## Project Structure

| Path | Purpose |
| --- | --- |
| `backend/src/auth.ts` | Student accounts, passwords and sessions |
| `backend/src/course.ts` | Course operations, ownership checks and partial updates |
| `backend/src/dataStore.ts` | Data types, `CourseUpdate` and JSON persistence |
| `backend/src/helper.ts` | Field validation, ID generation and session lookup |
| `backend/src/server.ts` | Express routes and JSON error handling |
| `backend/src/requestHelpers.ts` | HTTP clients for the integration tests |
| `backend/test/auth.test.ts` | Account unit and HTTP tests |
| `backend/test/course.test.ts` | Course unit and HTTP tests |
| `frontend/` | Reserved for the study plan editor |

## Development Approach

Each feature starts with a test of the expected behaviour. The backend implementation connects data types and validation to a business function, an Express route and a request helper. HTTP tests then check both the response and the saved data.
