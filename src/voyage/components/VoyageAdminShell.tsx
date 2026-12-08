"use client";

import { Inter } from "next/font/google";
import { installAdminFetch } from "@/voyage/lib/adminFetch";
import contentScale from "@/voyage/styles/AdminContentScale.module.css";

/*
 * AI Chatbot and AI Calling pages (copied from Ensis) inside the Ensis admin. What Ensis's dashboard
 * layout gave these pages: every plain fetch() to the backend carries the admin's token (some pages call fetch
 * directly), the Inter font, its typography and its compact content scale.
 */
installAdminFetch();

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export default function VoyageAdminShell({ children }: { children: React.ReactNode }) {
  return <div className={`${inter.variable} voyage-admin ${contentScale.adminContent} min-h-full`}>{children}</div>;
}
