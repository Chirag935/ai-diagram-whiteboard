# AI-Assisted Collaborative Diagramming Tool

## Overview
This project is an AI-assisted collaborative diagramming tool that features a real-time web-based whiteboard. Users can draw diagrams collaboratively, and the integrated AI service helps clean up the diagrams for better clarity and presentation.

## Features
- Real-time collaboration on a whiteboard
- Drawing tools including pen and shapes
- AI service integration for diagram cleanup
- User authentication for secure access

## Project Structure
The project is divided into three main parts:
- **Client**: The frontend application built with React.
- **Server**: The backend application that handles API requests and user authentication.
- **Shared**: A library for shared code between the client and server.

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm (version 6 or higher)
- Docker (for containerized deployment)

### Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd ai-diagram-whiteboard
   ```

2. Install dependencies for the client:
   ```
   cd client
   npm install
   ```

3. Install dependencies for the server:
   ```
   cd ../server
   npm install
   ```

4. (Optional) Install dependencies for the shared library:
   ```
   cd ../shared
   npm install
   ```

### Running the Application

#### Client
1. Start the client application:
   ```
   cd client
   npm start
   ```

#### Server
1. Start the server application:
   ```
   cd server
   npm start
   ```

### Docker Deployment
To run the application using Docker, use the following command:
```
docker-compose up
```

## Usage
- Access the client application in your web browser at `http://localhost:3000`.
- Users can create diagrams, collaborate in real-time, and utilize the AI service to clean up their diagrams.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.