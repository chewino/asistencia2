import { Header } from '@/components/shared/header';
import { Sidebar, SidebarProvider } from '@/components/ui/sidebar';
import { Nav } from '@/components/shared/nav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full flex-col">
        <Sidebar className="print-hidden">
          <Nav />
        </Sidebar>
        <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
          <Header />
          <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 main-content">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
