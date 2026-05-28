export interface User {
    id:         string;
    email:      string;
    username:   string;
    avatarUrl:  undefined;

    role: 'vendedor' | 'cliente';

    fullName?: string;
    createdAt: Date;
}