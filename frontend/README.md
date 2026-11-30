# HMCTS Dev Test Frontend

This will be the frontend for the brand new HMCTS case management system. As a potential candidate we are leaving
this in your hands. Please refer to the brief for the complete list of tasks! Complete as much as you can and be
as creative as you want.

This project uses GOV.UK controls and styling throughout the interface to match the GOV.UK design system and provide
consistent, accessible government service patterns.

To begin with, you should be able to run this by running:

1. `yarn install`
2. `yarn webpack`
3. `yarn start:dev` or navigate to package.json and run the script manually

You can change the structure however you like!

Open `https://localhost:3100`. Set `PORT` to change the frontend port.

## Interface

- The case page shows the fixed example case, linked tasks, and mocked case history.
- **Load All Tasks** retrieves tasks for case ID `1`.
- **Create New Task** creates a task with a title, description, status, due date, and due time.
- **Open** displays task details. Existing tasks can have their status changed.
- **Delete** removes a task and redirects to a success notification.

## Tests

Run commands from the `frontend` directory:

```bash
corepack yarn test:unit
corepack yarn test:routes
```

The unit tests use Jest. Route tests exercise the Express app and mock backend requests where needed. Current route
coverage includes the case home page, the blank task form at `GET /task`, task listing, opening, creation and
validation, status updates, and deletion. Functional browser tests can be run with:

```bash
corepack yarn test:functional
```

The functional tests use Playwright and use `http://localhost:3100` by default (`TEST_URL` in
`src/test/config.ts`). Start the development server in another terminal with `corepack yarn start:dev`, or set
`TEST_URL` to the URL of an already-running frontend. When overriding it for the development server, use the
HTTPS URL `https://localhost:3100`.
