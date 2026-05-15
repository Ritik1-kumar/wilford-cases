import React from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { ConfigProvider } from 'antd';
import { theme } from '../../assets/themeConfig';

const { Content } = Layout;

const MainLayout = () => {
  return (
    <ConfigProvider theme={theme}>
      <Layout className="min-h-screen font-product-sans">
        <Sidebar />
        <Layout className="bg-gray-50 pl-10 md:pl-[250px]">
          <Content className="p-6">
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

export default MainLayout;