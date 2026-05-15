import React, { useState, useEffect } from 'react';
import { Layout, Menu, Button, Drawer } from 'antd';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, FileText, User, Menu as MenuIcon } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { message } from 'antd';
import logo from '../../assets/logo(1).png';
import { useAuth } from '../../context/AuthContext';
import { IdcardOutlined, TeamOutlined } from '@ant-design/icons/lib';

const { Sider } = Layout;

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setDrawerVisible(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isPathSelected = (path) => {
    return location.pathname === path ||
      (path === '/' && location.pathname.startsWith('/case/'));
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      message.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      message.error('Error logging out: ' + error.message);
    }
  };

  const baseMenuItems = [
    {
      key: '/',
      icon: <FileText size={18} />,
      label: <Link to="/">Cases</Link>,
    },
    {
      key: '/profile',
      icon: <IdcardOutlined />,
      label: 'Profile',
      onClick: () => {
        navigate('/profile');
        if (isMobile) setDrawerVisible(false);
      },
    }
  ];

  const menuItems = user?.role === 'admin'
    ? [
      ...baseMenuItems,
      {
        key: '/estate-agents',
        icon: <TeamOutlined size={18} />,
        label: <Link to="/estate-agents">Estate Agents</Link>,
      }
    ]
    : baseMenuItems;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo Section */}
      <div className="h-16 flex items-center justify-center p-4 border-b">
        {collapsed ? (
          <img
            src={logo}
            alt="Logo"
            className="h-8 w-8 object-contain"
          />
        ) : (
          <img
            src={logo}
            alt="Logo"
            className="h-12"
            style={{ padding: '8px' }}
          />
        )}
      </div>

      {/* Menu Section */}
      <div className="flex flex-col h-[calc(100vh-64px)] justify-between">
        <Menu
          mode="inline"
          selectedKeys={[
            ...menuItems
              .filter(item => isPathSelected(item.key))
              .map(item => item.key)
          ]}
          items={menuItems}
          className="border-none"
          inlineCollapsed={collapsed}
        />

        {/* User Info and Logout Section */}
        <div className="border-t">
          <div className="px-4 py-3 border-b">
            <div className="flex items-center gap-2">
              <User size={18} className="text-gray-500 flex-shrink-0" />
              {!collapsed && (
                <div className="overflow-hidden">
                  <div className="text-sm font-medium truncate">
                    {user?.email || 'User'}
                  </div>
                  <div className="text-xs text-gray-500 truncate">
                    {user?.role || 'Role'}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="p-4">
            <button
              onClick={handleLogout}
              className="flex items-center justify-center w-full gap-2 px-4 py-2 text-white bg-red-500 rounded-md hover:bg-red-600 transition-colors"
            >
              <LogOut size={18} />
              
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Mobile hamburger menu button
  const mobileMenuButton = (
    <Button
      type="text"
      icon={<MenuIcon />}
      onClick={() => setDrawerVisible(true)}
      className="fixed top-4 left-4 z-50 md:hidden"
    />
  );

  if (isMobile) {
    return (
      <>
        {mobileMenuButton}
        <Drawer
          placement="left"
          onClose={() => setDrawerVisible(false)}
          open={drawerVisible}
          width={250}
          closable={false}
          bodyStyle={{ padding: 0 }}
          className="md:hidden"
        >
          {sidebarContent}
        </Drawer>
      </>
    );
  }

  return (
    <Sider
      width={250}
      collapsed={collapsed}
      onCollapse={setCollapsed}
      className="min-h-screen bg-white shadow-lg fixed hidden md:block"
      theme="light"
      collapsedWidth={80}
    >
      {sidebarContent}
    </Sider>
  );
};

export default Sidebar;