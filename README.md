# SAS - Sales Analytics & Solutions Platform

![Project Architecture](https://img.shields.io/badge/Architecture-Client--Server-blue)
![Backend](https://img.shields.io/badge/Backend-Modular_Monolith-darkgreen)
![License](https://img.shields.io/badge/license-MIT-green)

A full-stack sales analytics platform designed to help businesses track performance, identify trends, and make data-driven decisions through interactive dashboards and ML-powered insights.

## 🚀 Key Features

*   **Interactive Dashboards**: Real-time KPI cards, revenue trend charts, sales funnels, and regional breakdown visualizations.
*   **Machine Learning Insights**: Integrates 5 advanced ML models for seamless predictive analytics.
    *   *Sales Classification*
    *   *Customer Segmentation*
    *   *Anomaly Detection*
*   **Modular Architecture**: Built with a Client-Server structure utilizing a Modular Monolithic backend to cleanly separate domains (Accounts, Analytics, SAS).
*   **Automated Reporting**: Dynamic PDF report generation utilizing ReportLab.
*   **Modern UI/UX**: Fully responsive Single Page Application (SPA) with integrated Dark/Light themes.
*   **Secure**: JWT-based authentication for safe API data access.

## 🛠️ Technology Stack

### Frontend (Client)
*   **Framework**: React (Vite)
*   **Language**: TypeScript
*   **Styling**: Vanilla CSS / Tailwind (Responsive)

### Backend (Server)
*   **Framework**: Django & Django REST Framework
*   **Language**: Python
*   **Database**: MySQL (SQLite for dev)
*   **Security**: JWT (JSON Web Tokens)

### Machine Learning & Data Processing
*   **Libraries**: Scikit-Learn, XGBoost, Pandas
*   **Models Deployed**: Random Forest, K-Means, Decision Tree, Logistic Regression, XGBoost

---

## 📂 Project Structure

This project is separated into two main directories:

*   `/app` - Contains the React/TypeScript Frontend application.
*   `/backend` - Contains the Django REST Framework Modular Monolithic application.

For more detailed API Information, see the `API_DOCS.md` in the root directory.

## 🏃‍♂️ Getting Started

### Prerequisites
*   Node.js & npm (for frontend)
*   Python 3.9+ (for backend)
*   MySQL (optional, SQLite provided by default)

*(Detailed setup instructions for the backend and frontend can be found in their respective folders!)*
