import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CommunityTip } from "../types/minecraft";

export type PostType = "plan" | "idea";

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  username: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  type: PostType;
  userId: string;
  username: string;
  title: string;
  description: string;
  content: string;
  materials?: string[];
  likes: string[];
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

interface CommunityState {
  tips: CommunityTip[];
  posts: CommunityPost[];

  // Tip actions
  addTip: (tip: CommunityTip) => void;
  getTipsForProject: (projectId: string) => CommunityTip[];
  deleteTip: (tipId: string) => void;

  // Post actions
  addPost: (post: CommunityPost) => void;
  deletePost: (postId: string) => void;
  updatePost: (postId: string, updates: Partial<CommunityPost>) => void;
  getPost: (postId: string) => CommunityPost | undefined;
  getPostsByType: (type: PostType) => CommunityPost[];
  getUserPosts: (userId: string) => CommunityPost[];

  // Like actions
  toggleLike: (postId: string, userId: string) => void;

  // Comment actions
  addComment: (postId: string, comment: Comment) => void;
  deleteComment: (postId: string, commentId: string) => void;
}

export const useCommunityStore = create<CommunityState>()(
  persist(
    (set, get) => ({
      tips: [],
      posts: [],

      // Tip methods
      addTip: (tip) =>
        set((state) => ({
          tips: [...state.tips, tip],
        })),
      getTipsForProject: (projectId) => {
        const state = get();
        return state.tips.filter((t) => t.projectId === projectId);
      },
      deleteTip: (tipId) =>
        set((state) => ({
          tips: state.tips.filter((t) => t.id !== tipId),
        })),

      // Post methods
      addPost: (post) =>
        set((state) => ({
          posts: [post, ...state.posts],
        })),

      deletePost: (postId) =>
        set((state) => ({
          posts: state.posts.filter((p) => p.id !== postId),
        })),

      updatePost: (postId, updates) =>
        set((state) => ({
          posts: state.posts.map((post) =>
            post.id === postId
              ? { ...post, ...updates, updatedAt: new Date().toISOString() }
              : post
          ),
        })),

      getPost: (postId) => {
        const state = get();
        return state.posts.find((post) => post.id === postId);
      },

      getPostsByType: (type) => {
        const state = get();
        return state.posts
          .filter((post) => post.type === type)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },

      getUserPosts: (userId) => {
        const state = get();
        return state.posts
          .filter((post) => post.userId === userId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },

      toggleLike: (postId, userId) =>
        set((state) => {
          const post = state.posts.find((p) => p.id === postId);
          if (!post) return state;

          const hasLiked = post.likes.includes(userId);
          const newLikes = hasLiked
            ? post.likes.filter((id) => id !== userId)
            : [...post.likes, userId];

          return {
            posts: state.posts.map((p) =>
              p.id === postId
                ? { ...p, likes: newLikes, updatedAt: new Date().toISOString() }
                : p
            ),
          };
        }),

      addComment: (postId, comment) =>
        set((state) => ({
          posts: state.posts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  comments: [...post.comments, comment],
                  updatedAt: new Date().toISOString(),
                }
              : post
          ),
        })),

      deleteComment: (postId, commentId) =>
        set((state) => ({
          posts: state.posts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  comments: post.comments.filter((c) => c.id !== commentId),
                  updatedAt: new Date().toISOString(),
                }
              : post
          ),
        })),
    }),
    {
      name: "craft-companion-community-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
