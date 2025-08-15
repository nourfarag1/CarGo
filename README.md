# Cargo — Full-Stack Car-Care Service Platform

> A full-stack web application connecting car owners with service providers, featuring real-time chat, notifications, and live vehicle location tracking.

![Cargo Project Demo](./cargo-demo.gif)
*Demo showcasing the user booking a service, chatting with the provider, and tracking their location in real-time.*

---

## About The Project

This project was a solo endeavor to design and build a complete, end-to-end service marketplace from the ground up. The goal was to create a functional platform that solves a real-world problem: easily connecting customers with car-care providers.

As the sole developer, I was responsible for the entire development lifecycle, including:
*   Designing the system architecture and database schema.
*   Building the secure RESTful backend with ASP.NET Core.
*   Developing the responsive single-page application (SPA) user interface with Angular.
*   Implementing real-time features and integrating third-party APIs.

### Key Features:
*   **Secure User Authentication:** Implemented JWT-based authentication with distinct roles for customers and service providers.
*   **Service Booking System:** A complete workflow for users to browse, select, and book services from available providers.
*   **Real-time Chat & Notifications:** Built with **SignalR** to enable instant, bi-directional communication between customers and providers.
*   **Live Location Tracking:** Integrated the **Google Maps API** to show the real-time location and ETA of the service provider's vehicle on a map.

## Tech Stack

*   **Backend:** C#, ASP.NET Core, SignalR, Entity Framework Core
*   **Frontend:** Angular, TypeScript, HTML/CSS
*   **Database:** Microsoft SQL Server
*   **APIs:** Google Maps API

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

*   .NET 8 SDK
*   Node.js and Angular CLI (`npm install -g @angular/cli`)
*   Microsoft SQL Server

### Installation

1.  **Clone the repo:**
    ```sh
    git clone https://github.com/nourfarag1/CarGo.git
    ```
2.  **Configure Backend:**
    *   Navigate to the API project directory.
    *   In `appsettings.json`, update the `DefaultConnection` string to point to your local SQL Server instance.
    *   Add your Google Maps API key to the appropriate section in `appsettings.json`.
    *   Run database migrations to create the schema: `dotnet ef database update`
3.  **Configure Frontend:**
    *   Navigate to the UI project directory.
    *   Install NPM packages: `npm install`
4.  **Launch the Application:**
    *   Run the backend .NET API (e.g., from Visual Studio or using `dotnet run`).
    *   Run the Angular frontend: `ng serve`
    *   Open your browser to `http://localhost:4200`.

---
