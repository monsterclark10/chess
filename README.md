# Rav - Human-Style Open-Chat Chess Trainer

This is a web-based chess trainer that provides human-style feedback on your moves.

## Quick Start (Local Development)

This project is containerized with Docker.

### Prerequisites

- [Node.js](https://nodejs.org/en/) (v18 or higher)
- [npm](https://www.npmjs.com/)
- [Docker](https://www.docker.com/products/docker-desktop/)
- [Docker Compose](https://docs.docker.com/compose/install/)

### Running the Application

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd rav-chess-trainer
    ```

2.  **Set up environment variables:**
    Create a `.env` file in the root directory by copying the example:
    ```bash
    cp .env.example .env
    ```
    (No changes are needed for mock mode).

3.  **Install backend dependencies:**
    ```bash
    cd backend
    npm install
    cd ..
    ```

4.  **Install frontend dependencies:**
    ```bash
    cd frontend
    npm install
    cd ..
    ```

5.  **Run the backend server:**
    The backend runs in a Docker container.
    ```bash
    docker-compose up --build backend
    ```
    The backend will be available at `http://localhost:3001`.

6.  **Run the frontend development server:**
    In a new terminal:
    ```bash
    cd frontend
    npm run dev
    ```
    The frontend will be available at `http://localhost:5173`.

7.  **Open the application:**
    Open your browser and navigate to `http://localhost:5173`. You should see a chessboard. Open the developer console to see the backend response when you make a move.

## Project Structure

- `backend/`: Node.js Express server
- `frontend/`: React + Vite client
- `docker-compose.yml`: Defines the services for the application.
- `.env.example`: Example environment variables.
