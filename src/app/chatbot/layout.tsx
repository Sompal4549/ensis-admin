import VoyageAdminShell from "@/voyage/components/VoyageAdminShell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VoyageAdminShell>{children}</VoyageAdminShell>;
}
