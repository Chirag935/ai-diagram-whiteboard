export interface DiagramRequest {
    userId: string;
    diagramData: string; // Base64 encoded image or diagram data
}

export interface DiagramResponse {
    cleanedData: string; // Base64 encoded cleaned diagram data
    message: string; // Optional message from the AI service
}

export interface UserAuthentication {
    userId: string;
    token: string; // JWT or similar token for authentication
}

export interface UserRegistration {
    username: string;
    password: string;
    email: string;
}

export interface UserLogin {
    username: string;
    password: string;
}