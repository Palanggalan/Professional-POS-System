# Professional POS System with Barcode Scanner

A comprehensive Point of Sale (POS) system featuring a dual-platform approach with specific implementations for Native Android and a cross-platform React Native frontend.

## Project Structure

This repository contains two main projects:
1. **`app/`**: The **Native Android** project.
   - Built with Kotlin and modern Android Jetpack components.
   - Optimised for high-performance direct hardware interaction and offline stability.
2. **`POS-React-Native/`**: The **React Native** (Expo) project.
   - Features a modern, mobile-first UI with a bottom navigation tab system.
   - Includes real-time cart management, stock alerts, and a streamlined checkout flow.

## Key Features

- 📱 **Mobile-First Design**: Ergonomic layouts optimized for mobile sales environments.
- 🛒 **Inventory Management**: Real-time stock tracking with visual low-stock alerts.
- 🔎 **Integrated Scanning**: Barcode scanner integration for both item lookups and quick checkout.
- 📊 **Records & Analytics**: Comprehensive transaction history with daily/weekly/monthly statistics.
- 🔐 **Admin Security**: PIN-protected administrator access for inventory and profile management.

## Getting Started

### Native Android
1. Open the root folder in **Android Studio**.
2. Sync Project with Gradle Files.
3. Run the `app` module on your device or emulator.

### React Native
1. Navigate to the `POS-React-Native` directory.
2. Run `npm install` to install dependencies.
3. Start the project with `npx expo start`.
4. Use the Expo Go app or a development build to test the UI.

## Git Branching Strategy

This project follows a professional branching model to ensure code stability:

- **`main`**: Stores the official release history. This branch is always stable and production-ready.
- **`develop`**: The integration branch for features. All finished features are merged here before going to `main`.
- **`feature/*`**: Dedicated branches for new features or UI improvements (e.g., `feature/pos-ui-overhaul`).

### Typical Workflow
1. Create a feature branch from `develop`.
2. Commit changes and test.
3. Merge the feature branch back into `develop`.
4. Merge `develop` into `main` for releases.
