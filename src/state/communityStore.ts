import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CommunityTip } from "../types/minecraft";

export type PostType = "plan" | "idea";
export type NotificationType = "like" | "comment";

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

export interface CommunityNotification {
  id: string;
  type: NotificationType;
  postId: string;
  postTitle: string;
  fromUserId: string;
  fromUsername: string;
  toUserId: string; // The post author who receives the notification
  message: string;
  read: boolean;
  createdAt: string;
}

interface CommunityState {
  tips: CommunityTip[];
  posts: CommunityPost[];
  notifications: CommunityNotification[];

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
  toggleLike: (postId: string, userId: string, username: string) => void;

  // Comment actions
  addComment: (postId: string, comment: Comment) => void;
  deleteComment: (postId: string, commentId: string) => void;

  // Notification actions
  addNotification: (notification: CommunityNotification) => void;
  getUserNotifications: (userId: string) => CommunityNotification[];
  markNotificationAsRead: (notificationId: string) => void;
  getUnreadCount: (userId: string) => number;
  clearNotifications: (userId: string) => void;
}

export const useCommunityStore = create<CommunityState>()(
  persist(
    (set, get) => ({
      tips: [],
      posts: [],
      notifications: [],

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

      toggleLike: (postId, userId, username) =>
        set((state) => {
          const post = state.posts.find((p) => p.id === postId);
          if (!post) return state;

          const hasLiked = post.likes.includes(userId);
          const newLikes = hasLiked
            ? post.likes.filter((id) => id !== userId)
            : [...post.likes, userId];

          // Create notification if it's a new like and not the post author liking their own post
          const newNotifications = [...state.notifications];
          if (!hasLiked && userId !== post.userId) {
            const notification: CommunityNotification = {
              id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              type: "like",
              postId: post.id,
              postTitle: post.title,
              fromUserId: userId,
              fromUsername: username,
              toUserId: post.userId,
              message: `${username} liked your post "${post.title}"`,
              read: false,
              createdAt: new Date().toISOString(),
            };
            newNotifications.push(notification);
          }

          return {
            posts: state.posts.map((p) =>
              p.id === postId
                ? { ...p, likes: newLikes, updatedAt: new Date().toISOString() }
                : p
            ),
            notifications: newNotifications,
          };
        }),

      addComment: (postId, comment) =>
        set((state) => {
          const post = state.posts.find((p) => p.id === postId);
          if (!post) return state;

          // Create notification if not the post author commenting on their own post
          const newNotifications = [...state.notifications];
          if (comment.userId !== post.userId) {
            const notification: CommunityNotification = {
              id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              type: "comment",
              postId: post.id,
              postTitle: post.title,
              fromUserId: comment.userId,
              fromUsername: comment.username,
              toUserId: post.userId,
              message: `${comment.username} commented on "${post.title}"`,
              read: false,
              createdAt: new Date().toISOString(),
            };
            newNotifications.push(notification);
          }

          return {
            posts: state.posts.map((p) =>
              p.id === postId
                ? {
                    ...p,
                    comments: [...p.comments, comment],
                    updatedAt: new Date().toISOString(),
                  }
                : p
            ),
            notifications: newNotifications,
          };
        }),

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

      // Notification methods
      addNotification: (notification) =>
        set((state) => ({
          notifications: [notification, ...state.notifications],
        })),

      getUserNotifications: (userId) => {
        const state = get();
        return state.notifications
          .filter((n) => n.toUserId === userId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },

      markNotificationAsRead: (notificationId) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === notificationId ? { ...n, read: true } : n
          ),
        })),

      getUnreadCount: (userId) => {
        const state = get();
        return state.notifications.filter((n) => n.toUserId === userId && !n.read).length;
      },

      clearNotifications: (userId) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.toUserId !== userId),
        })),
    }),
    {
      name: "craft-companion-community-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
