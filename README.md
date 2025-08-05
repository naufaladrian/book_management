# Book Management System

A full-stack web application for managing books and categories, built with Node.js/Express backend and React frontend.

## 🚀 Features

- **Book Management**: Create, read, update, and delete books
- **Category Management**: Organize books by categories
- **RESTful API**: Clean API endpoints for all operations
- **Modern Frontend**: React-based user interface with Tailwind CSS
- **Database Integration**: MySQL database with Prisma ORM

## 📋 Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (version 16 or higher)
- **npm** (comes with Node.js)
- **MySQL**
- **Git**

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/naufaladrian/book_management
```

### 2. Backend Setup

#### Step 1: Navigate to Backend Directory
```bash
cd backend
```

#### Step 2: Install Dependencies
```bash
npm install
```

#### Step 3: Database Configuration

1. Create a MySQL database for the project:
```sql
CREATE DATABASE book_management;
```

2. Create a `.env` file in the backend directory:
```bash
touch .env
```

3. Add the following environment variables to `.env`:
```env
DATABASE_URL="mysql://username:password@localhost:3306/book_management"
```
Replace `username` and `password` with your MySQL credentials.

#### Step 4: Database Migration
```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

```

#### Step 5: Start the Backend Server
```bash
node src/index.js
```

The backend server will start on `http://localhost:5000`

### 3. Frontend Setup

#### Step 1: Open a New Terminal and Navigate to Frontend Directory
```bash
cd frontend
```

#### Step 2: Install Dependencies
```bash
npm install
```

#### Step 3: Create `.env` file
```bash
touch .env
```

#### Step 4: Add the following environment variables to `.env`:
```env
VITE_API_URL = "http://localhost:5000/api"
```

#### Step 5: Start the Development Server
```bash
npm run dev
```

The frontend application will start on `http://localhost:5173`

## 🚀 Running the Application

### Development Mode

1. **Start Backend** (Terminal 1):
```bash
cd backend
node src/index.js
```

2. **Start Frontend** (Terminal 2):
```bash
cd frontend
npm run dev
```

3. **Access the Application**:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000/api

## 👤 Author

M Naufal Adrian Pratama Putra
