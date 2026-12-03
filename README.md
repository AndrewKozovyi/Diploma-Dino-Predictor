<div align="center">

<img src="FE/public/logo-hatch-scan.svg" alt="Dino Predictor logo" width="120" />

# Dino Predictor

**Upload a photo of a fossil bone and find out which dinosaur it most likely belongs to.**

A neural network names the most probable genus, shows how confident it is,
lists the runner-up candidates and highlights the parts of the photo it relied on.

[![Live demo](https://img.shields.io/badge/demo-dino--predictor.vercel.app-2e7d32?style=for-the-badge)](https://dino-predictor.vercel.app)

[![Frontend](https://github.com/AndrewKozovyi/Diploma-Dino-Predictor/actions/workflows/frontend.yml/badge.svg)](https://github.com/AndrewKozovyi/Diploma-Dino-Predictor/actions/workflows/frontend.yml)
[![Backend](https://github.com/AndrewKozovyi/Diploma-Dino-Predictor/actions/workflows/backend.yml/badge.svg)](https://github.com/AndrewKozovyi/Diploma-Dino-Predictor/actions/workflows/backend.yml)
![Angular](https://img.shields.io/badge/Angular-20-dd0031?logo=angular&logoColor=white)
![.NET](https://img.shields.io/badge/.NET-10-512bd4?logo=dotnet&logoColor=white)
![ONNX Runtime](https://img.shields.io/badge/ONNX%20Runtime-1.31-005ced?logo=onnx&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL%20Server-Azure%20SQL-cc2927?logo=microsoftsqlserver&logoColor=white)

</div>

> ⚠️ The demo runs on free tiers. After a quiet period the API and the database fall asleep, so the first request can take up to a minute. Everything after that is fast. ⚠️

---

## Contents

- [Features](#features)
- [How it works](#how-it-works)
- [The model](#the-model)
- [Tech stack](#tech-stack)
- [Repository layout](#repository-layout)
- [Architecture](#architecture)
- [API](#api)
- [Running locally](#running-locally)
- [Quality checks](#quality-checks)
- [Deployment](#deployment)
- [Author](#author)

---

## Features

- **Identify a fossil.** Drag and drop or pick a JPEG, PNG or WebP photo (up to 10 MB). The result shows:
  - the most likely genus and the model's confidence;
  - a warning when the model is not sure;
  - the top-5 candidates with their probabilities;
  - a **heat map** (class activation map) over the photo that shows which areas drove the decision;
  - file name, analysis time, processing time and model version.
- **Recent results** on the home page: the last 10 predictions.
- **Accounts** (optional, the app works without signing in):
  - sign up with an email and a password, or with Google; the display name is optional and defaults to the part of the email before `@`;
  - every prediction made while signed in belongs to the account, anonymous ones are shown as "guest";
  - a profile page with the latest prediction and the user's own history;
  - edit the display name and email, upload a photo with a crop dialog, change or set a password;
  - delete the account after confirming the password: the predictions stay in the history as the guest's;
  - public profiles: click an author in the history to see their predictions.
- **History** of every prediction:
  - filters by genus, by author name and by date range;
  - sorting by dinosaur name, confidence, author or date;
  - server-side pagination with 10 / 25 / 50 rows per page;
  - every filter, page and sort lives in the URL, so a view can be bookmarked or shared;
  - click a row to open the full details in a dialog (`?prediction=<id>`), closable with Esc or the Back button.
- **Two languages**, Ukrainian and English. Dinosaur names are translated on the server.
- **Light and dark themes.** On wide screens a button in the header switches between them, signed in or not; its sun or moon icon shows the theme in use. The full choice (system, light, dark) is in the side menu on phones and on your own profile page. The choice is saved in the browser, and "system" follows the OS setting.
- **Responsive.** Tables turn into cards on phones, and the navigation folds into a side menu.
- **Accessible.** Keyboard navigation, focus management in dialogs, `aria-sort` on sortable columns, live regions for result counts, respect for `prefers-reduced-motion`.

---

## How it works

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Angular SPA
    participant API as ASP.NET Core API
    participant M as ONNX model
    participant C as Cloudinary
    participant DB as SQL Server

    U->>FE: drops a fossil photo
    FE->>API: POST /api/Predictions (multipart)
    API->>API: validate type, size, dimensions
    API->>M: 224x224 tensor
    M-->>API: 9 probabilities + feature maps
    API->>API: build the heat map (CAM)
    API->>C: upload the photo and the heat map
    API->>DB: save the request and the top-5 results
    API-->>FE: 201 Created, PredictionDetails
    FE-->>U: genus, confidence, candidates, heat map
```

1. The browser sends the photo to the API.
2. The API checks the file and prepares it for the model: applies EXIF orientation, resizes the shortest side to 224 px, centre-crops to 224×224 and scales the pixels to `[0, 1]`.
3. ONNX Runtime runs the classifier **inside the API process**, so there is no separate ML service to host.
4. The class activation map is computed from the last feature maps and the classifier weights, then blended over the photo as a JPEG.
5. The photo and the heat map go to Cloudinary. The request and its top-5 candidates are stored in SQL Server.
6. The API returns the result with dinosaur names in the language from the `Accept-Language` header.

---

## The model

| | |
|---|---|
| Architecture | **YOLO11n-cls** (Ultralytics), exported to ONNX, opset 17 |
| Input | `1×3×224×224`, float32, NCHW, RGB in `[0, 1]` |
| Outputs | softmax over 9 classes, plus `1×1280×7×7` feature maps for the heat map |
| Heat map | CAM: `max(0, Σ weightₖ · featureₖ)` for the top class, normalised to `[0, 1]` |
| Export check | on 100 images: 100% top-1 agreement with the original weights, CAM within `1e-5` of Grad-CAM |

The model knows **9 genera**:

| | | |
|---|---|---|
| Allosaurus | Camarasaurus | Camptosaurus |
| Deinonychus | Edmontosaurus | Monoclonius |
| Stegosaurus | Torosaurus | Triceratops |

Everything the API needs is in [`ML/`](ML): `model.onnx`, `labels.json`, `cam-weights.bin` and `model-info.json`, which describes the inputs, the outputs and the exact preprocessing.

The research part of the diploma, where the model was trained and evaluated, lives in a separate repository: **[Diploma Research](https://github.com/AndrewKozovyi/Diploma-Research)**.

---

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | Angular 20 (standalone components, signals, zoneless change detection), `rxResource`, Angular CDK Dialog, SCSS with design tokens, custom i18n with `uk` / `en`, ngx-image-cropper |
| Backend | ASP.NET Core on .NET 10, OData 9 for filtering, sorting and paging, EF Core 10, ProblemDetails errors |
| Authentication | JWT access tokens and rotating refresh tokens in `HttpOnly` cookies, ASP.NET Core Identity password hasher, Google Identity Services |
| Machine learning | ONNX Runtime 1.31, SixLabors.ImageSharp for decoding, resizing and rendering the heat map |
| Data | SQL Server (Azure SQL in production), schema migrations with DbUp from plain SQL scripts |
| Storage | Cloudinary for the photos and heat maps |
| Tooling | ESLint, Stylelint, Prettier, CSharpier, SQLFluff, Lefthook git hooks, GitHub Actions |
| Hosting | Vercel (frontend), Render in Docker (API), Azure SQL Database free offer |

---

## Repository layout

```
.
├── BE/                       ASP.NET Core API
│   ├── Dockerfile            production image (build context: repository root)
│   └── DinoPredictorAPI/
│       ├── Api/              controllers, DTOs, OData helpers, error mapping
│       ├── Application/      use-case services, account rules, sign-in strategies, mapping
│       ├── Infrastructure/   EF Core, DbUp, ONNX inference, Cloudinary, auth cookies and tokens, localisation, upload limits
│       ├── Interfaces/       contracts between the layers
│       └── Extensions/       service registration, authentication, CORS, health checks
├── DB/                       SQL migration scripts, applied in timestamp order
├── ML/                       ONNX model, labels, CAM weights, model description
├── FE/                       Angular application
│   ├── public/               static files, translations (i18n/*.json), logos for both themes
│   ├── scripts/              environment and SVG sprite generators
│   └── src/app/
│       ├── core/             HTTP interceptors, OData query builder, i18n, notifications, scroll handling
│       ├── domain/           data access and UI for predictions, dinosaur types and users (session, account)
│       ├── features/         pages: home, history, log in / sign up, user profile, error page
│       ├── layout/           header, side menu, footer, language switcher
│       ├── shared/           reusable UI: data grid, schema-driven form, dialog, avatar, select, paginator…
│       └── interfaces/       TypeScript models
└── .github/workflows/        CI for the frontend, the backend and the SQL scripts
```

---

## Architecture

### Frontend

The app is split into layers, and ESLint enforces the direction of imports:

```
features  →  domain  →  shared  →  core
```

- **core** knows nothing about the app's domain: HTTP interceptors (API base URL, `Accept-Language`, error toasts), the OData query builder, i18n and the theme. Colors are CSS custom properties with a second set under `[data-theme='dark']`; a small inline script in `index.html` sets the theme before Angular starts, so the page doesn't flash.
- **shared** holds generic UI. The **data grid** is described in TypeScript: each column declares a header, a width, a text value or a component, and an optional sort key. The grid renders itself, switches to cards below 600 px, and has built-in server-side pagination and sorting. **Forms** work the same way: a schema lists the fields (type, label, autocomplete, hint and error texts), and one component renders them with validation messages and the accessibility attributes.
- **domain** is split into a transport-only `*Api` class and a `*Service` that builds requests (OData parameters, `FormData`), so HTTP code never contains business logic.
- **features** are lazy-loaded pages. Page state such as filters, page number, sort order and the open dialog is read from the URL through component input binding, so Back and Forward work as expected.
- **Session.** The tokens never reach JavaScript: they live in `HttpOnly` cookies. On start the app asks `/api/auth/refresh` who is signed in. When a request fails with `auth.sessionExpired`, an interceptor refreshes the session once and repeats the request. After signing in, the app goes back to the page in `returnUrl` (only same-site paths, never the login page itself).

### Backend

- **Api → Application → Infrastructure**, with the contracts in `Interfaces`.
- **Sign-in** uses the strategy pattern: one `POST /api/auth/login` endpoint takes a `loginType` (`password` or `google`), and `AuthService` picks the matching `ISignInStrategy`. Sign-up is a strategy too. Google ID tokens are verified on the server.
- **Sessions**: a 15-minute JWT in the `dp_access` cookie (`Path=/api`) and a 30-day refresh token in `dp_refresh` (`Path=/api/auth`). Refresh tokens are stored only as SHA-256 hashes and rotate on every refresh; changing the password ends all other sessions. Cookies are `HttpOnly`, `Secure` and `SameSite=Strict`.
- `GET /api/Predictions` accepts a restricted OData subset. Allowed fields and operators are validated, everything else returns `400 invalidQuery`. The API returns `{ items, count }` and never more than 50 rows per page.
- The schema is created and updated by **DbUp** at startup from the scripts in `DB/`. Each script runs exactly once.
- Inference, image storage and localisation are behind interfaces, so the pieces can be swapped or tested in isolation.

### Data model

| Table | Purpose |
|---|---|
| `DinoTypes` | the genera the model knows |
| `Languages` | supported languages |
| `DinoTypeTranslations` | genus names per language |
| `Users` | accounts: display name, email (unique, case-insensitive), password hash, Google subject, photo |
| `RefreshTokens` | SHA-256 hashes of the refresh tokens, deleted together with the user |
| `PredictHistoryRequests` | one row per uploaded photo: file name, Cloudinary ids of the photo and the heat map, model version, processing time, author (`UserId`, `NULL` for the guest and for deleted accounts) |
| `PredictHistoryResults` | the top-5 candidates with rank and probability |

---

## API

Base URL: `/api`. JSON is camelCase, dates are ISO 8601 in UTC, ids are GUIDs. Send `Accept-Language: uk` or `en` to get translated dinosaur names. Errors are ProblemDetails with a machine-readable `code`, for example `account.emailTaken`.

| Method | Path | Description |
|---|---|---|
| `POST` | `/Predictions` | `multipart/form-data` with an `image` field (JPEG, PNG or WebP, up to 10 MB and 12000×12000 px). Saved as the signed-in user's, otherwise as the guest's. Returns `201` with the full result. |
| `GET` | `/Predictions` | Paged history, newest first. OData: `$top`, `$skip`, `$filter` on `DinoType/Code`, `CreatedAt`, `User/Id` and `contains(User/DisplayName, '…')`, `$orderby` on `CreatedAt`, `Probability`, `DinoType/Name` and `User/DisplayName`. Each row has `user`, `null` for the guest. |
| `GET` | `/Predictions/{id}` | One prediction with all candidates, image URLs and the author. |
| `GET` | `/DinoTypes` | All genera the model knows, sorted by name. |
| `POST` | `/auth/register` | `{ email, displayName?, password }`. Creates the account and starts a session. |
| `POST` | `/auth/login` | `{ loginType: "password", email, password }` or `{ loginType: "google", credential }`. Starts a session. |
| `POST` | `/auth/refresh` | Rotates the session cookies: `200` with the user, or `204` when there is no session. |
| `POST` | `/auth/logout` | Ends the session and clears the cookies. |
| `GET` / `PUT` / `DELETE` | `/account` | The signed-in user; update the display name and email; delete the account (`{ password }`). |
| `PUT` | `/account/password` | Change the password, or set the first one for a Google account. |
| `PUT` / `DELETE` | `/account/avatar` | Upload (`multipart/form-data`, `image`) or remove the photo. |
| `GET` | `/account/{id}` | Someone's public profile: `{ id, displayName, avatarUrl }`. |
| `GET` | `/health` | Health check, including the database connection. |

Example:

```http
GET /api/Predictions?$top=10&$skip=0&$orderby=Probability desc&$filter=DinoType/Code eq 'Stegosaurus'
Accept-Language: en
```

---

## Running locally

### Prerequisites

- [Node.js 22](https://nodejs.org/)
- [.NET SDK 10.0.403](https://dotnet.microsoft.com/) or newer (see [`BE/global.json`](BE/global.json))
- SQL Server: LocalDB, Express or Developer edition
- A free [Cloudinary](https://cloudinary.com/) account
- Optional, for Google sign-in: an OAuth **Web application** client in [Google Cloud Console](https://console.cloud.google.com/apis/credentials) with `http://localhost` and `http://localhost:4200` among the authorized JavaScript origins

### 1. Backend

The development settings already point to a local SQL Server database called `DinoPredictor` and create it on the first run. Keep the keys in user secrets, never in `appsettings`:

```bash
cd BE/DinoPredictorAPI
dotnet user-secrets set "Cloudinary:CloudName" "<cloud-name>"
dotnet user-secrets set "Cloudinary:ApiKey" "<api-key>"
dotnet user-secrets set "Cloudinary:ApiSecret" "<api-secret>"
dotnet user-secrets set "Auth:JwtSecret" "<random string, at least 32 characters>"
dotnet user-secrets set "Auth:GoogleClientId" "<client-id>.apps.googleusercontent.com"
dotnet run
```

The API does not start without `Auth:JwtSecret` and `Auth:GoogleClientId`. A random key can be generated in PowerShell:

```powershell
$bytes = New-Object byte[] 48; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes); [Convert]::ToBase64String($bytes)
```

The API starts on `http://localhost:5080`, and Swagger UI is available at `http://localhost:5080/swagger`.

If your SQL Server is not the default local instance, override the connection string:

```bash
dotnet user-secrets set "ConnectionStrings:Default" "<connection-string>"
```

### 2. Frontend

```bash
cd FE
cp src/environments/.env.example src/environments/.env
npm ci
npm start
```

Put the same Google client id into `GOOGLE_CLIENT_ID` in `src/environments/.env`; leave it empty to hide the Google button.

Open `http://localhost:4200`. The dev server proxies `/api` to `http://localhost:5080` ([`FE/proxy.conf.json`](FE/proxy.conf.json)), so the API and the session cookies share the app's origin and no CORS setup is needed. To open the app from a phone on the same network, run `npx ng serve --host 0.0.0.0` and use your computer's IP address.

In development mode `/ui-test` shows every shared UI component on one page.

### Frontend scripts

| Command | What it does |
|---|---|
| `npm start` | generates `environment.ts` and the icon sprite, then runs the dev server |
| `npm run build` | production build into `FE/dist/DinoPredictor/browser` |
| `npm run lint` / `npm run lint:styles` | ESLint and Stylelint |
| `npm run format` / `npm run format:check` | Prettier |
| `npm run generate` | only regenerates `environment.ts` from `.env` and the SVG sprite from `src/assets/icons` |

`environment.ts` is generated from `src/environments/.env` or from process environment variables (`API_URL`, `DEFAULT_LANGUAGE`, `GOOGLE_CLIENT_ID`), so production builds get their settings from the hosting platform.

---

## Quality checks

- **Git hooks** ([Lefthook](https://github.com/evilmartians/lefthook)) run on every commit: CSharpier for C#, SQLFluff for SQL, ESLint, Stylelint and Prettier for the frontend.
  ```bash
  python -m venv .venv
  .venv/Scripts/pip install -r requirements-dev.txt
  .venv/Scripts/lefthook install
  ```
- **GitHub Actions**:
  - frontend: format check, ESLint, Stylelint and a production build;
  - backend: CSharpier check and build, with warnings treated as errors in CI;
  - SQL: SQLFluff lint of the migration scripts.

---

## Deployment

| Part | Platform | Notes |
|---|---|---|
| Frontend | **Vercel** | root directory `FE`, settings in [`FE/vercel.json`](FE/vercel.json). Environment variables: `API_URL=/api`, `GOOGLE_CLIENT_ID` |
| API | **Render**, Docker | [`BE/Dockerfile`](BE/Dockerfile) with the repository root as the build context. Secrets come from environment variables: `ConnectionStrings__Default`, `Cloudinary__*`, `Auth__JwtSecret`, `Auth__GoogleClientId` |
| Database | **Azure SQL Database**, free offer | serverless, pauses itself when idle; the schema is created by DbUp on the API's first start |
| Images | **Cloudinary** | |

**Why `/api` goes through Vercel.** [`FE/vercel.json`](FE/vercel.json) rewrites `/api/*` to the Render service, so Vercel works as a reverse proxy. The browser only talks to the Vercel domain, and the session cookies belong to it. With `SameSite=Strict` cookies a direct call to the Render domain would be cross-site, and browsers would not send them. Add the Vercel domain to the Google client's authorized JavaScript origins.

The production build of the API needs the Six Labors community license in `BE/DinoPredictorAPI/sixlabors.lic`, which is already committed.

---

## Author

**Andrew Kozovyi**. Dino Predictor is a diploma project, 2026.

| Repository | What it contains |
|---|---|
| [Diploma Research](https://github.com/AndrewKozovyi/Diploma-Research) | the research part of the diploma: training and evaluating the model used here |
| [Dino Predictor](https://github.com/AndrewKozovyi/Diploma-Dino-Predictor) | this web application |

[![GitHub profile](https://img.shields.io/badge/GitHub-AndrewKozovyi-181717?logo=github)](https://github.com/AndrewKozovyi)
[![Diploma Research](https://img.shields.io/badge/Diploma-Research-2e7d32?logo=github)](https://github.com/AndrewKozovyi/Diploma-Research)
