import TopNavbar from './TopNavbar';
import BottomNavbar from './BottomNavbar';

const AppLayout = ({ children }) => {
  return (
    <>
      <TopNavbar />
      <main className="ft-main-content">
        <div className="container-xl px-3 px-lg-4">{children}</div>
      </main>
      <BottomNavbar />
    </>
  );
};

export default AppLayout;