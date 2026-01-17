# Contract Management Platform

A Next.js application for creating reusable contract templates (blueprints) and managing contracts through their lifecycle from creation to signing.

## Live Demo
The application is deployed on Vercel and can be accessed here:  
👉 https://contract-management-platform-pink.vercel.app/


## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

4. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Architecture and Design Decisions

- **Next.js 16** with App Router for server-side rendering and routing
- **Zustand** for client-side state management with localStorage persistence (no backend required)
- **TypeScript** for type safety across the application
- **CSS Modules** for component-scoped styling
- **State Management**: Two separate stores (`blueprint.store.ts` and `contract.store.ts`) for separation of concerns
- **Lifecycle Management**: Centralized contract status transitions with validation rules in `utils/lifecycle.ts`
- **Field Types**: Support for text, date, signature, and checkbox fields in blueprints
- **Status Workflow**: Contracts follow a linear progression (created → approved → sent → signed → locked) with revocation capability at any point

## Assumptions and Limitations

- **No Backend**: All data is stored in browser localStorage via Zustand's persist middleware
- **Single User**: No authentication or multi-user support
- **No Data Persistence Across Devices**: Data is browser-specific and not synced
- **No File Storage**: Signature fields are stored as data, but no actual document generation or PDF export
- **Client-Side Only**: No server-side API or database integration
- **Browser Storage Limits**: Subject to localStorage size constraints (~5-10MB typically)

