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
src/
├── components/          # Reusable UI components
│   ├── charts/         # Chart components (ECharts)
│   ├── layout/         # Layout components (Header, Sidebar, etc.)
│   └── ui/             # Basic UI components
├── features/           # Feature-based modules
│   ├── auth/           # Authentication pages and components
│   ├── dashboard/      # Dashboard pages and components
│   ├── devices/        # Device management
│   └── users/          # User management
├── hooks/              # Custom React hooks
├── pages/              # Route-level pages
├── router/             # React Router configuration
├── services/           # API services and HTTP client
├── stores/             # Zustand stores
├── styles/             # SCSS styles with modular architecture
│   ├── abstracts/      # Variables, mixins, functions
│   ├── base/           # Reset, typography
│   ├── components/     # Component styles
│   ├── layout/         # Layout styles
│   └── utilities/      # Utility classes
├── types/              # TypeScript type definitions
└── config/             # Configuration files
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
   yarn dev
   ```

The application will be available at `http://localhost:5173`

## 📜 Available Scripts

- `yarn dev` - Start development server
- `yarn build` - Build for production
- `yarn preview` - Preview production build
- `yarn lint` - Run ESLint
- `yarn lint:fix` - Fix ESLint issues
- `yarn type-check` - Run TypeScript type checking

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
├── abstracts/          # Variables, mixins, functions
├── base/               # Reset, typography, base elements
├── components/         # Component-specific styles
├── layout/             # Layout-specific styles
└── utilities/          # Utility classes
```

### CSS Modules
- Scoped class names prevent style conflicts
- Co-located with components for better maintainability
- SCSS preprocessing for variables and mixins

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
