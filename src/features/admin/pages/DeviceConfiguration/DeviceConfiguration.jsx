import { useEffect, useState } from 'react';
import { DataTable, EmptyState, LoadingState } from '../../../../components/ui/DataFeedback/DataFeedback';
import { deviceService } from '../../../../services/api/deviceService';
import './DeviceConfiguration.layout.css';

const columns = [
  { key: 'name', header: 'Tên mẫu', render: (device) => device.name },
  { key: 'type', header: 'Loại', render: (device) => device.type },
  { key: 'ip', header: 'IPv4 mặc định', render: (device) => device.ip || '—' },
];

export function DeviceConfiguration() {
  const [devices, setDevices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    deviceService.getDevices()
      .then((records) => {
        if (active) setDevices(records);
      })
      .catch(() => {
        if (active) setLoadError('Không thể tải danh mục thiết bị.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="device-configuration">
      <h1 className="display-font">Cấu hình thiết bị mẫu</h1>
      {isLoading && <div role="status"><LoadingState label="Đang tải thiết bị…" /></div>}
      {loadError && <p role="alert">{loadError}</p>}
      {!isLoading && !loadError && (
        <DataTable
          columns={columns}
          data={devices}
          keyExtractor={(device) => device.id}
          emptyState={<EmptyState title="Chưa có thiết bị mẫu" />}
        />
      )}
    </section>
  );
}
