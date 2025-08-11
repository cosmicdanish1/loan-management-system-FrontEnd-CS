# 🚀 Electron React TypeScript App

> Bican Pvt. Ltd
>
> Electron App Watcher and Runner — Smart development tool (build, watch, restart)

A modern desktop application built with Electron, React, TypeScript, and SCSS. Features a beautiful UI with secure IPC communication between main and renderer processes.

## ✨ Features

- **Electron** - Cross-platform desktop app framework
- **React 19** - Modern React with latest features
- **TypeScript** - Type-safe development
- **SCSS** - Advanced CSS with variables and mixins
- **Vite** - Lightning-fast build tool
- **Secure IPC** - Safe communication between processes
- **Responsive Design** - Works on all screen sizes
- **Dark Mode Support** - Automatic theme switching
- **Modern UI** - Beautiful gradients and animations

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, SCSS
- **Desktop**: Electron 37
- **Build Tool**: Vite 7
- **Styling**: SCSS with CSS variables
- **Development**: Hot reload, TypeScript compilation

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd electron-react-ts
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install additional dev dependencies** (if not already installed)
   ```bash
   npm install -D @types/node wait-on
   ```

## 🚀 Development

### Start Development Server
```bash
npm run dev
```

This will:
- Start Vite dev server on port 5173
- Launch Electron app
- Enable hot reload for both React and Electron

### Build for Production
```bash
npm run build
```

This will:
- Build React app with Vite
- Compile TypeScript for Electron
- Output to `dist/` directory

### Preview Production Build
```bash
npm run preview
```

## 📁 Project Structure

```
electron-react-ts/
├── src/
│   ├── main/           # Electron main process
│   │   ├── main.ts     # Main window creation
│   │   └── preload.ts  # Preload script
│   ├── renderer/       # React app
│   │   ├── App.tsx     # Main React component
│   │   └── main.tsx    # React entry point
│   └── styles/         # SCSS styles
│       ├── variables.scss  # Global SCSS variables
│       └── index.scss      # Global styles
├── dist/               # Build output
├── index.html          # HTML entry point
├── vite.config.ts      # Vite configuration
├── tsconfig.json       # TypeScript config
├── tsconfig.electron.json # Electron TS config
└── package.json        # Dependencies and scripts
```

## 🔧 Configuration

### Vite Configuration
- React plugin enabled
- SCSS preprocessing with global variables
- Build output to `dist/renderer`
- Development server on port 5173

### TypeScript Configuration
- Strict mode enabled
- React JSX support
- Separate configs for main and renderer processes

### SCSS Variables
- Comprehensive color palette
- Typography scale
- Spacing system
- Shadow and transition presets
- Responsive breakpoints

## 🎨 Styling

The app uses a modern design system with:

- **Color Palette**: Primary, secondary, and accent colors
- **Typography**: Inter font family with consistent sizing
- **Spacing**: 8-point grid system
- **Shadows**: Multiple shadow levels for depth
- **Transitions**: Smooth animations and hover effects
- **Responsive**: Mobile-first design approach
- **Dark Mode**: Automatic theme switching

## 🔒 Security Features

- **Context Isolation**: Prevents direct access to Node.js APIs
- **Preload Script**: Secure API exposure to renderer
- **External Link Protection**: Opens external links safely
- **Window Creation Prevention**: Blocks unauthorized windows

## 📱 IPC Communication

The app demonstrates secure communication between main and renderer processes:

```typescript
// Send message to main process
window.electronAPI.sendMessage('Hello from renderer!')

// Receive message from main process
window.electronAPI.onMessage((message) => {
  console.log('Message from main:', message)
})

// Get app version
const version = await window.electronAPI.getAppVersion()
```

## 🚀 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run dev:vite` - Start Vite dev server only
- `npm run dev:electron` - Start Electron only
- `npm run build:vite` - Build React app only
- `npm run build:electron` - Build Electron only

## 🔧 Development Tips

1. **Hot Reload**: Both React and Electron support hot reloading
2. **TypeScript**: Full type safety for both processes
3. **SCSS**: Use variables from `variables.scss` for consistency
4. **IPC**: Add new APIs in `preload.ts` and handle in `main.ts`
5. **Styling**: Follow the established design system

## 📦 Building for Distribution

To create distributable packages:

```bash
# Install electron-builder
npm install -D electron-builder

# Build and package
npm run electron:dist
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🙏 Acknowledgments

- Electron team for the amazing desktop framework
- React team for the modern UI library
- Vite team for the fast build tool
- TypeScript team for type safety

---

Built with ❤️ using Electron, React, TypeScript & SCSS
