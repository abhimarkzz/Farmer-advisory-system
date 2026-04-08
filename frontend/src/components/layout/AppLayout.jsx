import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function AppLayout({ children, title, subtitle }) {
  return (
    <div className="flex min-h-screen bg-earth-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title={title} subtitle={subtitle} />
        <main className="flex-1 p-6 page-enter">{children}</main>
      </div>
    </div>
  );
}
