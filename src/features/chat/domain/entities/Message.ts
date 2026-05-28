import { Content } from "@google/generative-ai";

export interface Message {
  id: string;
  roomId: string;
  userId: string;     
  content: string;
  imageUrl?: string;    
  createdAt: Date;       
  authorUsername?: string; 
  text: Content;
}

export interface Room{
    id: string;
    name: string;
    createdBy: string;
    createAt: Date;
}
