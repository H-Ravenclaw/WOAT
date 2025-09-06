# IoT Management System (WOAT)

A modern IoT device management platform built with React 18, TypeScript, and Vite.

## 🚀 Features

- **Modern Tech Stack**: React 18 + TypeScript + Vite + SCSS + CSS Modules
- **State Management**: Zustand for client state, TanStack Query for server state
- **UI Components**: Ant Design 5 with custom styling
- **Charts & Visualization**: Apache ECharts with unified chart system supporting 6+ chart types
- **IoT Data Integration**: Real-time data visualization with WebSocket support
- **Authentication**: Cookie-based shared auth (HttpOnly cookies, Axios withCredentials, CSRF protection)
- **Package Management**: Yarn Berry with Plug'n'Play for zero-install experience
- **Code Quality**: ESLint + Prettier + TypeScript strict mode

## 📁 Project Structure

```
apps/
├── admin/                      # Admin app (React + Vite)
│   └── src/
│       ├── components/
│       ├── features/
│       ├── router/
│       ├── services/           # Admin domain services (menus/permissions)
│       └── stores/             # Admin auth store extends shared base
└── portal/                     # Portal app (React + Vite)
    └── src/
        └── stores/             # Portal auth store uses shared base

packages/
└── shared/                     # Shared code for all apps
    └── src/
        ├── charts/             # Unified chart system
        │   ├── components/
        │   │   ├── categories/ # Base chart components (BaseChart, LineChart, etc.)
        │   │   └── IotChart.tsx # IoT business chart component
        │   ├── hooks/          # Chart-related hooks
        │   ├── types.ts        # Chart type definitions
        │   ├── themes.ts       # Chart theme system
        │   ├── presets.ts      # Chart preset configurations
        │   └── configFactory.ts # Chart configuration factory
        ├── config/             # Centralized config & endpoints
        ├── contexts/           # React contexts (LinkViewContext)
        ├── core/               # http, auth utils, bootstrap
        ├── form/               # Reusable form components & configs
        │   ├── FormModal.tsx   # Unified form modal (with Context integration)
        │   ├── DynamicFormField.tsx # Dynamic form fields
        │   ├── fieldConfigs.ts # Field configurations
        │   ├── validationRules.ts # Validation rules
        │   └── types.ts        # Form type definitions
        ├── hooks/              # Shared hooks (IoT data, statistics, realtime)
        ├── router/             # ProtectedRoute, listeners
        ├── services/           # Shared services (auth, IoT)
        ├── stores/             # Shared store base (auth)
        ├── styles/
        │   └── abstracts/      # SCSS tokens (variables, mixins, functions)
        └── table/              # Reusable table components
            ├── DataTable.tsx   # Unified data table (with Context integration)
            ├── FilterBar.tsx   # Filter bar component
            └── types.ts        # Table type definitions

public/
└── mockServiceWorker.js        # MSW worker (root)
```

## 🛠️ Tech Stack

### Core
- **React 18.2+** - UI framework
- **TypeScript 5.0+** - Type safety
- **Vite 5.0+** - Build tool and dev server

### State Management
- **Zustand** - Client state management
- **TanStack Query** - Server state management
- **React Hook Form** - Form state management

### UI & Styling
- **Ant Design 5.12+** - UI component library
- **SCSS** - CSS preprocessor
- **CSS Modules** - Scoped styling

### Charts & Data Visualization
- **Apache ECharts 5.4+** - Charting library
- **echarts-for-react** - React wrapper for ECharts
- **Unified Chart System** - Centralized chart components with theme support
- **IoT Integration** - Specialized components for IoT data visualization

### HTTP & API
- **Axios** - HTTP client
- **Day.js** - Date manipulation

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Yarn Berry** - Package management with PnP

## 🚦 Getting Started

### Prerequisites

- Node.js 18+ 
- Yarn Berry (Yarn 3+/4.0.2)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd WOAT
   ```

2. **Enable Corepack (if not already enabled)**
   ```bash
   corepack enable
   ```

3. **Install dependencies**
   ```bash
   yarn install
   ```

4. **Set up environment variables**
   ```bash
   # Recommended: use env/.env.development and env/.env.production
   # Edit these files with your configuration
   ```

5. **Start development server**
   ```bash
   # Admin only
   yarn dev:admin

   # Portal only
   yarn dev:portal

   # Run both in parallel
   yarn dev:all
   ```

Default dev URLs:

- Admin: `http://localhost:5173`
- Portal: `http://localhost:5174` (or the next free port)

## 📜 Available Scripts

- `yarn dev:admin` - Start admin dev server
- `yarn dev:portal` - Start portal dev server
- `yarn dev:all` - Start both admin and portal dev servers in parallel
- `yarn build:admin` - Build admin for production
- `yarn build:portal` - Build portal for production
- `yarn build` - Build admin then portal
- `yarn preview:admin` - Preview admin production build
- `yarn preview:portal` - Preview portal production build
- `yarn lint` - Run ESLint across the repo
- `yarn lint:fix` - Fix ESLint issues
- `yarn type-check` - TypeScript project references build

## 📦 Yarn Workspace Commands (Portal)

Run workspace-scoped commands for the Portal app (`@woat/portal`):

```bash
# Type-check the Portal app only
yarn workspace @woat/portal type-check

# Start the Portal dev server
yarn workspace @woat/portal dev

# Install dependencies for the Portal app
# (Add a package to the Portal workspace)
yarn workspace @woat/portal add <package>@<version>

# Remove a package from the Portal workspace
yarn workspace @woat/portal remove <package>

# After adding/removing, ensure the lockfile is up to date (usually automatic):
yarn install
```

Examples for the current setup:

```bash
# Replace Tweakpane with Leva in the Portal app
yarn workspace @woat/portal remove tweakpane
yarn workspace @woat/portal add leva
```

## 🔧 Configuration

### Environment Variables (key ones)

Use `env/.env.development` and `env/.env.production`.

```bash
# Auth endpoints (default to backend paths)
VITE_AUTH_LOGIN_API=/core/login
VITE_AUTH_ME_API=/core/admin/detail
VITE_AUTH_LOGOUT_API=/core/logout

# Login route base (frontend login page URL)
VITE_LOGIN_URL=/login

# MSW (mocks) in dev
VITE_ENABLE_MSW=false
```

### Yarn Berry Configuration

This project uses Yarn Berry with Plug'n'Play (PnP) for faster installs and zero-install capability. The configuration is in `.yarnrc.yml`.

### VS Code Integration

For optimal development experience with Yarn Berry:

1. Install Yarn SDKs:
   ```bash
   yarn dlx @yarnpkg/sdks vscode
   ```

2. When prompted by VS Code, select "Allow" to use the workspace TypeScript version.

## 🏗️ Architecture

### Component Architecture
- **Feature-based organization** - Components grouped by business domain
- **Reusable component library** - Shared form and table components in `@shared`
- **Context integration** - LinkViewContext for unified state management and event communication
- **Composition over inheritance** - Prefer composition patterns
- **CSS Modules** - Scoped styling with SCSS preprocessing
- **TypeScript interfaces** - Strict typing for props and data

### Shared Component Library

The project includes a comprehensive set of reusable components:

#### Form Components (`@shared/form`)
- **FormModal** - Unified form modal with Context integration for automatic refresh and event handling
- **DynamicFormField** - Dynamic form field rendering based on configuration
- **Field Configurations** - Pre-built field configs for common use cases (user forms, etc.)
- **Validation Rules** - Centralized validation rule library

#### Table Components (`@shared/table`)
- **DataTable** - Unified data table with Context integration, filtering, pagination, and selection
- **FilterBar** - Configurable filter bar with multiple input types
- **Column Management** - Dynamic column visibility and configuration

#### Context System (`@shared/contexts`)
- **LinkViewContext** - Event bus and state management for component communication
  - Search state synchronization
  - Selection state management
  - Event-driven actions (reload, modal open/close)
  - Automatic data refresh coordination

#### Usage Example

```tsx
import { FormModal, DataTable, LinkViewProvider } from '@shared'

// Wrap your page with LinkViewProvider
function UserManagementPage() {
  return (
    <LinkViewProvider initialSearch={{ page: 1, pageSize: 10 }}>
      <UserListContent />
    </LinkViewProvider>
  )
}

// Use integrated components with automatic Context integration
function UserListContent() {
  return (
    <>
      <DataTable
        tableConfig={tableConfig}
        filterConfig={filterConfig}
        data={users}
        reloadTag="users"
        enableSelection={true}
        onFilterChange={handleFilterChange}
      />
      
      <FormModal
        visible={modalVisible}
        fields={userFieldConfigs}
        reloadTag="users"
        onCreate={userService.createUser}
        onUpdate={userService.updateUser}
      />
    </>
  )
}
```

### State Management
- **Zustand stores** - Simple, scalable state management
- **TanStack Query** - Server state with caching, background updates
- **Local component state** - React useState for UI-only state

### API Layer
- **Axios instance** - withCredentials enabled; CSRF header for unsafe methods; unified 401 handling
- **Service layer** - Organized API calls by domain (auth, devices, users)
- **Type-safe responses** - All API responses typed with TypeScript

## 🎨 Styling Architecture

### SCSS Structure
```
styles/
├── base/               # Reset, typography, base elements
├── components/         # Component-specific styles
├── layout/             # Layout-specific styles
└── utilities/          # Utility classes

# Shared design tokens live in:
packages/shared/src/styles/abstracts/  # variables, mixins, functions
```

### CSS Modules
- Scoped class names prevent style conflicts
- Co-located with components for better maintainability
- SCSS preprocessing for variables and mixins

### SCSS Shared Abstracts Usage (Monorepo)

【中文简版要点总结】

- 所有变量/混入/函数统一放在 `packages/shared/src/styles/abstracts/`，通过别名 `@shared` 引用。
- Vite 的 `additionalData` 仅对入口样式生效（如 `*.module.scss`、`main.scss`），对通过 Sass `@use` 引入的子模块不生效。
- 凡是被 `@use` 引入的 SCSS 部分文件，必须在文件顶部添加：

  ```scss
  @use '@shared/styles/abstracts' as *;
  ```

- CSS Modules 通常无需显式导入；若出现变量/混入未定义报错，再在该文件顶部补上同样的 `@use` 即可。
- 禁止在各 app 保留本地 `abstracts/` 副本，避免冲突与重复维护。

This monorepo centralizes SCSS variables, mixins, and functions under the shared package at `packages/shared/src/styles/abstracts/` and exposes it via the alias `@shared`.

Key rules:

- ️Use the shared abstracts everywhere. Do not keep app-local duplicates.
- Vite's `css.preprocessorOptions.scss.additionalData` injects code only into top-level entry styles (e.g., CSS Modules imported by components, or the main entry like `main.scss`).
- SCSS partials imported via Sass `@use` do not inherit `additionalData`. Each such partial must explicitly import the shared abstracts.

How to import:

- In any SCSS partial that is brought in via `@use` from another SCSS file:

  ```scss
  @use '@shared/styles/abstracts' as *;
  ```

- In CSS Modules (e.g., `*.module.scss`) or other top-level styles directly imported by JavaScript/TypeScript, the Vite injection usually suffices. If you still see "Undefined variable/mixin" errors, add the same `@use` line at the top of that file.

Alias reference:

- The alias `@shared` maps to `packages/shared/src` via each app's Vite config (e.g., `apps/admin/vite.config.ts`). The shared abstracts entry is `@shared/styles/abstracts`.

Rationale:

- Avoid duplicate module conflicts and ensure consistency of design tokens across apps. Explicit `@use` on partials aligns with the Sass module system and prevents undefined variable/mixin errors during builds.

Examples:

- A layout partial imported by `styles/main.scss` using Sass `@use`:

  ```scss
  // apps/admin/src/styles/layout/_header.scss
  @use '@shared/styles/abstracts' as *;
  .header { height: $header-height; }
  ```

- A feature CSS Module imported directly by a component (in most cases no extra import is needed due to Vite injection):

  ```scss
  // apps/admin/src/features/devices/pages/DeviceListPage.module.scss
  .deviceList { margin-bottom: $spacing-lg; }
  // If variables are reported undefined in rare cases, add:
  // @use '@shared/styles/abstracts' as *;
  ```

Maintenance notes:

- Admin app: local `apps/admin/src/styles/abstracts/` has been removed; all partials imported via `@use` explicitly import the shared abstracts.
- Portal app: currently no `.scss` partials under `apps/portal/src/` that require changes.

### Mock Service Worker (MSW)

- Worker file: `public/mockServiceWorker.js` (root)
- Enable in development via env flag:

  ```bash
  VITE_ENABLE_MSW=true
  ```

- Each app can conditionally start MSW based on its environment configuration.

## 🔐 Authentication (Unified, Cookie-Based)

- **Session model**: HttpOnly cookies set by backend on `/core/login`; no tokens in localStorage or URL.
- **HTTP client**: `@shared/core/http`
  - `withCredentials: true` so cookies are sent automatically
  - CSRF protection via `X-XSRF-TOKEN` header (reads `XSRF-TOKEN` cookie)
  - 401 handling: redirect to `config.auth.loginUrl` (no token clearing needed)
- **Shared services**: `@shared/services/auth`
  - `login(payload)` - server sets cookies; returns user info (token field optional and ignored)
  - `fetchMe()` - fetch current user (`VITE_AUTH_ME_API`, default `/core/admin/detail`)
  - `logout()` - POST `/core/logout`, then redirect to login
- **Bootstrap & guards**: from `@shared`
  - `bootstrapAuthApp()` / `validateAndInitOnBoot()` / `ProtectedRoute`
  - Pre-render guard is a no-op in cookie mode; apps call `fetchMe()` on boot to set user
  - **Shared store base**: `@shared/stores/createAuthStoreBase`
    - 以 `user` 是否存在判断 `isAuthenticated`
    - token 相关 API 为兼容性 no-op；`bindAuthTokenSync` 为 no-op

Admin 扩展了菜单/权限，并通过 `initSystem()` 拉取用户 + 菜单 + 权限；Portal 复用基础能力。

### Backend Setup (Cookie/CORS/CSRF)

- **Cookies**
  - Set `HttpOnly`, `Secure` (HTTPS), `SameSite=Lax` (or `None` if cross-site + requires `Secure`).
  - If Admin/Portal are on subdomains, set cookie `Domain=.example.com` to share across subdomains.
- **CORS** (if frontend and API are on different origins)
  - `Access-Control-Allow-Origin: https://<frontend-origin>` (do not use `*` with credentials)
  - `Access-Control-Allow-Credentials: true`
  - Allow headers e.g. `Access-Control-Allow-Headers: X-Requested-With, Content-Type, X-XSRF-TOKEN`
  - Allow methods: `GET, POST, PUT, PATCH, DELETE, OPTIONS`
- **CSRF** (double-submit cookie)
  - Server sets a non-HttpOnly cookie `XSRF-TOKEN`.
  - Frontend sends header `X-XSRF-TOKEN` (axios is configured to read the cookie and attach this header).

### Usage Snippets

Add a logout button (Admin/Portal) using shared service:

```tsx
// any React component
import { logout } from '@shared/services/auth'

export function LogoutButton() {
  return <button onClick={() => logout()}>Logout</button>
}
```

Bootstrap on app start and guard routes:

```tsx
// main.tsx (simplified)
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { bootstrapAuthApp } from '@shared/core/authBootstrap'
import { ProtectedRoute } from '@shared/router/ProtectedRoute'
import { fetchMe } from '@shared/services/auth'

async function start() {
  await bootstrapAuthApp(async () => {
    // validate session via cookie
    await fetchMe()
  })
}

start()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={<ProtectedRoute isAuthenticated={/* from store */} element={<AppLayout />} />}
        />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
```

## 📊 Data Visualization

### Chart System Architecture

```
@shared/charts - Unified chart system
├── Base Components (categories/)
│   ├── BaseChart - Core ECharts wrapper
│   ├── LineChart - Line/area chart component
│   ├── PieChart - Pie/rose chart component
│   └── GaugeChart - Gauge/meter component
├── Business Components
│   └── IotChart - IoT data visualization component
├── Configuration System
│   ├── configFactory - Chart config generators
│   ├── themes - Chart theme definitions
│   └── presets - Pre-configured chart setups
└── Integration Hooks
    ├── useIotStatistics - Statistical data fetching
    ├── useIotRealtime - Real-time data streaming
    └── useIotDeviceManager - Device management
```

### Supported Chart Types

- **Line Charts** - Time series data, trends
- **Area Charts** - Filled line charts for cumulative data
- **Bar Charts** - Horizontal bar comparisons
- **Pie Charts** - Categorical data distribution
- **Rose Charts** - Nightingale rose diagrams
- **Graph Charts** - Network relationship visualization
- **Mixed Charts** - Dual-axis comparative displays
- **Gauge Charts** - Real-time metrics and KPIs

### IoT Data Integration

```tsx
import { IotChart } from '@shared/charts'

// Real-time temperature monitoring
<IotChart 
  uid="sensor001" 
  field="temperature" 
  chartType="line"
  config={{ title: "Temperature Trend", unit: "°C" }}
/>

// Power consumption pie chart
<IotChart 
  uid="device001" 
  field="power" 
  chartType="pie"
  config={{ title: "Power Distribution" }}
/>
```

### Features

- **Real-time Updates** - WebSocket integration for live data
- **Theme System** - Multiple built-in themes (default, dark, photovoltaic)
- **Responsive Design** - Auto-resize with container changes
- **Type Safety** - Full TypeScript support
- **Preset Configurations** - Quick setup for common scenarios
- **Custom Styling** - Flexible theming and configuration options

## 🚀 Deployment

### Build for Production

```bash
yarn build
```

The built files will be in the `dist/` directory.

### Environment-specific Builds

```bash
# Development build
yarn build --mode development

# Production build
yarn build --mode production
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions, please [open an issue](https://github.com/your-repo/issues) on GitHub.
