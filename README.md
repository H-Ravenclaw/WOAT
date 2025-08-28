# IoT Management System

A modern IoT device management platform built with React 18, TypeScript, and Vite.

## 🚀 Features

- **Modern Tech Stack**: React 18 + TypeScript + Vite + SCSS + CSS Modules
- **State Management**: Zustand for client state, TanStack Query for server state
- **UI Components**: Ant Design 5 with custom styling
- **Charts & Visualization**: Apache ECharts for data visualization
- **Authentication**: JWT-based authentication with refresh tokens
- **Package Management**: Yarn Berry with Plug'n'Play for zero-install experience
- **Code Quality**: ESLint + Prettier + TypeScript strict mode

## 📁 Project Structure

```
apps/
├── admin/                      # Admin application (React + Vite)
│   ├── public/
│   ├── src/
│   │   ├── features/           # Feature modules (auth, devices, users, ...)
│   │   ├── components/
│   │   ├── services/           # API services using shared http client
│   │   ├── stores/
│   │   ├── styles/             # App styles (uses shared abstracts)
│   │   │   ├── base/
│   │   │   ├── components/
│   │   │   ├── layout/
│   │   │   └── utilities/
│   │   └── router/
│   └── vite.config.ts
├── portal/                     # Portal application (React + Vite)
│   ├── public/
│   ├── src/
│   └── vite.config.ts

packages/
└── shared/                     # Shared code and styles for apps
    ├── src/
    │   ├── config/
    │   ├── http/
    │   └── styles/
    │       └── abstracts/      # Centralized variables, mixins, functions
    └── package.json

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
   cd iot-front-react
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
   cp .env.example .env.development
   # Edit .env.development with your configuration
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

### Environment Variables

Create `.env.development` and `.env.production` files based on `.env.example`:

```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:3000/api
VITE_API_TIMEOUT=10000

# Authentication
VITE_AUTH_TOKEN_KEY=iot_token
VITE_AUTH_REFRESH_TOKEN_KEY=iot_refresh_token

# Application
VITE_APP_NAME=IoT Management System
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION=Modern IoT device management platform

# Development flags
VITE_DEV_TOOLS=true
VITE_DEBUG_MODE=true
VITE_MOCK_API=false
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
- **Composition over inheritance** - Prefer composition patterns
- **CSS Modules** - Scoped styling with SCSS preprocessing
- **TypeScript interfaces** - Strict typing for props and data

### State Management
- **Zustand stores** - Simple, scalable state management
- **TanStack Query** - Server state with caching, background updates
- **Local component state** - React useState for UI-only state

### API Layer
- **Axios instance** - Configured with interceptors for auth and error handling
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

## 🔐 Authentication

- JWT-based authentication with access and refresh tokens
- Automatic token refresh on API calls
- Protected routes with authentication guards
- Persistent login state with localStorage

## 📊 Data Visualization

- Apache ECharts for rich, interactive charts
- Responsive chart components
- Real-time data updates
- Custom chart themes matching the design system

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
