# SchoolFund

A web app for class fundraising: parents pay for trips and events online, and the class treasurer sees who has paid and where the money went. Team project built with Spring Boot and React.

| Collection | Class |
|---|---|
| ![Collection with progress and payment history](docs/img/collections.png) | ![Class with its join code](docs/img/classes.png) |
| **Children** | **Admin panel** |
| ![Parent's list of children](docs/img/children.png) | ![Admin panel with the list of parents](docs/img/admin.png) |

## Features

**Parents**
- add children and join a class with a code
- top up a balance and pay for each child
- download PDF reports and chat with other parents

**Treasurers** (a parent who creates a class becomes its treasurer)
- approve or reject children who want to join
- create collections with an amount per child, a due date and attachments
- withdraw funds, with every deposit and withdrawal in the payment history
- close or delete a collection; deleting refunds the parents

**Administrators**
- block or delete parents, classes and collections
- search and generate reports

## Stack

- **Backend:** Java 21, Spring Boot 3.4, Spring Security with JWT, Spring Data JPA, MapStruct, H2
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Radix UI, jsPDF

The backend is split into controllers, services, repositories, DTOs and mappers. Logging out puts the token on a blacklist, and one exception handler returns errors in a common format.

```
backend/    REST API (Spring Boot, port 8080)
frontend/   single-page app (Vite, port 5173)
```

## Running it

You need JDK 21 or newer and Node.js 20 or newer. Start the backend first: the frontend loads data from it on startup.

```bash
cd backend
sh ./mvnw spring-boot:run
```

On Windows use `mvnw.cmd spring-boot:run`.

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and log in with a demo account:

| Role | E-mail | Password |
|---|---|---|
| Parent and treasurer | `anna@test.com` | `password123` |
| Parent | `marek@test.com` | `alamakota12` |
| Administrator | `tomek@test.com` | `kotletschabowy` |

The database lives in memory, so data resets every time the backend restarts. To use another backend address, set `VITE_API_URL` for the frontend.

## Known limitations

This is a university project, not a production system. **Do not put it on a public server.**

- The API does not enforce authorization: most endpoints, including the admin ones, work without a token, and parent data is returned with password hashes.
- The JWT secret is stored in `application.properties`.
- Payments are simulated and amounts use `double` instead of `BigDecimal`.
- `npm run build` fails because of a top-level `await` in `frontend/src/lib/pdf-generator.ts`; the development server works.
- There are no automated tests. Chat refreshes by polling every 3 seconds.

## Authors

[Albert Brożyna](https://github.com/albertbrozyna), [SzkopikRafal](https://github.com/SzkopikRafal), [kuba122388](https://github.com/kuba122388), [DanielSzymczak](https://github.com/DanielSzymczak)
