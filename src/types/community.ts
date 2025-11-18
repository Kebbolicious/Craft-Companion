export type PostType = "plan" | "idea";

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  username: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  type: PostType;
  userId: string;
  username: string;
  title: string;
  description: string;
  content: string; // Detailed build plan or idea description
  materials?: string[]; // Optional materials list for plans
  images?: string[]; // Optional image URLs
  likes: string[]; // Array of user IDs who liked
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  userId: string;
  username: string;
  usernameChanges: number; // Track how many times username was changed
  joinedAt: string;
  posts: string[]; // Array of post IDs
  likedPosts: string[]; // Array of post IDs
}
