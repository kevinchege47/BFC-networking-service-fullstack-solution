import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DeviceListPage } from './pages/DeviceListPage';
import { DeviceDetailPage } from './pages/DeviceDetailPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DeviceListPage />} />
        <Route path="/devices/:id" element={<DeviceDetailPage />} />
      </Routes>
    </BrowserRouter>
  );
}
