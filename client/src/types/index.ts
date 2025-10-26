export type Diagram = {
    id: string;
    title: string;
    content: string; // This could be a JSON representation of the diagram
    createdAt: Date;
    updatedAt: Date;
};

export type User = {
    id: string;
    username: string;
    email: string;
    createdAt: Date;
    updatedAt: Date;
};

export type AuthResponse = {
    token: string;
    user: User;
};

export type AIResponse = {
    cleanedContent: string; // The cleaned diagram content
    success: boolean;
    message?: string; // Optional message for errors or additional info
};