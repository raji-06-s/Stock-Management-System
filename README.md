# Stock Management System

A web-based inventory management application built to manage stock levels, roll inventory, stock receipts, cutting operations, vendors, and stock write-offs in one place.

## Overview

The Stock Management System helps users maintain inventory records and monitor stock availability. It provides a central dashboard to view inventory information and supports day-to-day stock operations.

The application is developed using the MERN stack, with a React frontend, Node.js and Express.js backend, and MongoDB for data storage.

## Features

- **Dashboard** – View inventory summaries and stock information.
- **Inventory Management** – Monitor product stock quantities and available metres.
- **Receive Stock** – Record incoming stock, including roll details and vendor information.
- **Roll Management** – Track individual rolls and their remaining lengths.
- **Cut Roll** – Record cutting operations and update the remaining roll length.
- **Stock Write-off** – Record damaged or written-off stock.
- **Vendor Management** – Maintain supplier details.
- **Low-Stock Alerts** – Identify products whose available stock falls below the defined minimum level.
- **Stock History** – Maintain records of stock movements and operations.

## Technology Stack

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- MongoDB
- Mongoose

**Development Tools**
- Git
- GitHub
- npm

## Project Structure

```text
Stock-Management-System/
├── client/
│   ├── public/
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
├── server/
│   ├── src/
│   │   ├── logic.js
│   │   ├── models.js
│   │   ├── seed.js
│   │   └── server.js
│   └── test/
│       └── logic.test.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

Make sure the following are installed:

- Node.js
- npm
- MongoDB instance or MongoDB Atlas account
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/raji-06-s/Stock-Management-System.git
cd Stock-Management-System
```

### 2. Install dependencies

```bash
npm install
npm install --prefix server
npm install --prefix client
```

### 3. Configure environment variables

Create a `.env` file inside the `server` directory using `server/.env.example` as a reference.

Set the required environment variables, including the MongoDB connection string and server port, according to the example configuration.

Do not commit actual credentials or database passwords to GitHub.

### 4. Start the backend

From the project root, run:

```bash
npm run dev --prefix server
```

### 5. Start the frontend

Open a separate terminal in the project root and run:

```bash
npm run dev --prefix client
```

Open the local URL displayed by Vite in your browser.

## Testing

The project includes backend logic tests. To run them, use:

```bash
npm test --prefix server
```

## Environment Configuration

The application requires a valid MongoDB connection for database operations. Configure the connection string in the server environment before starting the backend.

Keep environment files containing real credentials private.

## Future Improvements

- Role-based authentication and access control
- Advanced inventory reports and analytics
- Enhanced supplier and purchase history
- Improved deployment monitoring

## Author

**Rajeswari Singaraj**

GitHub: [raji-06-s](https://github.com/raji-06-s)

## License

This project is available for educational and portfolio purposes. Add a license file if you intend to distribute it under a specific open-source license.
