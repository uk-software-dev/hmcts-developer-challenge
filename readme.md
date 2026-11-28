# HMCTS Developer Challenge

A case and task management application with a Java/Spring Boot backend and a TypeScript/Express frontend. The frontend uses GOV.UK Frontend and Ministry of Justice Frontend components, including GOV.UK controls and sortable tables.

# Scope

This is a task-management demonstration, not a complete case-management system:

- Case details come from a fixed example endpoint and are not stored or editable.
- Tasks are associated with the example case (case ID `1`); selecting or managing other cases is not implemented.
- Task titles do not need to be unique, so a case can have multiple tasks with the same title.
- A task requires a title, description, status and due date. The form accepts today or a future date and rejects dates before today.
- A task can be created with any supported status, including **Complete**. Existing tasks, event completed ones, can also have their status changed.  If a real piece of work these requuirements would be confirmed with stake holders.
- Authentication and authorization are not implemented; access and permissions must be added before using this
  application with real case data.

## Screenshots

Here are some screenshots illustrating the use of the Gov Uk Design System (https://design-system.service.gov.uk)

![alt text](image.png)

![alt text](image-1.png)

![alt text](image-2.png)

![alt text](image-3.png)

## Features

- View example case information and its tasks
- Create tasks with a title, description, status, and due date
- Open task details and change task status
- Delete tasks
- Filter status values and validate form input
- Store tasks in SQLite or a temporary in-memory repository

## Technology

- **Backend:** Java 21, Spring Boot 4, SQLite, Gradle
- **Frontend:** Node.js, Express 5, TypeScript, Nunjucks
- **UI:** GOV.UK Frontend and Ministry of Justice Frontend
- **Tests:** JUnit 5, Jest, Supertest, CodeceptJS/Playwright

## Prerequisites

- Java 21
- Node.js 18 or later
- Yarn 4.16.0

## Run locally

Start the backend from the repository root:

```sh
cd backend
./gradlew bootRun
```

The API is available at `http://localhost:4000`. The application also provides Swagger UI at
`http://localhost:4000/swagger-ui/index.html`.

In a second terminal, start the frontend:

```sh
cd frontend
corepack yarn install
corepack yarn build
corepack yarn start:dev
```

Open `https://localhost:3100`. The development server uses a local HTTPS certificate; accept or trust the
certificate if your browser prompts you.

The frontend's default backend URL is `http://localhost:4000`.

## API

| Method   | Path                                | Purpose                        |
| -------- | ----------------------------------- | ------------------------------ |
| `GET`    | `/get-example-case`                 | Returns the fixed example case |
| `GET`    | `/get-task-list?caseId=1`           | Lists tasks for a case         |
| `GET`    | `/get-task-by-id?caseId=1&taskId=1` | Returns one task               |
| `POST`   | `/save-task`                        | Creates a task                 |
| `PATCH`  | `/patch-task/{id}/{statusCode}`     | Changes a task status          |
| `DELETE` | `/delete-task/{id}`                 | Deletes a task                 |

Supported status codes:

| Code   | Description |
| ------ | ----------- |
| `0001` | Not started |
| `0002` | In progress |
| `0003` | On hold     |
| `0004` | Complete    |

Example create request:

```sh
curl -X POST http://localhost:4000/save-task \
  -H 'Content-Type: application/json' \
  -d '{
    "caseId": 1,
    "title": "Review case documents",
    "description": "Check the submitted evidence",
    "statusCode": "0001",
    "status": "",
    "dueDate": "2026-12-01T00:00:00"
  }'
```

The backend accepts today or a future due date. It requires a case ID greater than zero, a title, and a supported
status code.

## Task storage

SQLite is the default repository. It creates `./data/tasks.db` relative to the backend working directory and
prevents duplicate seed tasks by leaving existing task data unchanged:

```sh
cd backend
TASK_REPOSITORY=sqlite TASK_SQLITE_PATH=./data/tasks.db ./gradlew bootRun
```

For temporary, process-local storage:

```sh
cd backend
TASK_REPOSITORY=memory ./gradlew bootRun
```

## Tests

Backend unit and integration tests:

```sh
cd backend
./gradlew test integration
```

Frontend unit and route tests:

```sh
cd frontend
corepack yarn test:unit
corepack yarn test:routes
```

For frontend browser tests, keep the frontend development server running, then run:

```sh
cd frontend
corepack yarn test:functional
```

Backend functional and smoke tests require the backend to be running:

```sh
cd backend
TEST_URL=http://localhost:4000 ./gradlew functional smoke
```

Build and type-check the frontend:

```sh
cd frontend
corepack yarn build
corepack yarn tsc --noEmit
```

## Project structure

- `backend/` - Spring Boot API, repositories, models, and backend tests
- `frontend/` - Express routes, Nunjucks views, assets, and frontend tests
- `image*.png` - Screenshots of the demonstration interface

## Scope and limitations

This is a task-management demonstration, not a complete case-management system:

- The example case is fixed and is not persisted or editable.
- Tasks are associated with case ID `1`; selecting or managing other cases is not implemented.
- Task titles do not need to be unique.
- Authentication and authorization are not implemented.
- The UI and API do not implement audit history or concurrent-edit conflict handling.
- No production database or deployment configuration is provided.

## Screenshots

![Case task list](image.png)

![Linked task grid](image-1.png)

![Deleted task confirmation](image-2.png)

![Create task form](image-3.png)
