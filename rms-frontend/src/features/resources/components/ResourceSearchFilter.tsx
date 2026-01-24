import { Form, Input, InputNumber, Button, Space } from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
// ✅ Sửa: Thêm từ khóa 'type' vào import
import type { ResourceSearchRequest } from '@/types/resource.types';

interface ResourceSearchFilterProps {
  onSearch: (values: ResourceSearchRequest) => void;
  loading?: boolean;
}

export const ResourceSearchFilter = ({ onSearch, loading }: ResourceSearchFilterProps) => {
  const [form] = Form.useForm();

  const handleSearch = () => {
    const values = form.getFieldsValue();
    onSearch(values);
  };

  const handleReset = () => {
    form.resetFields();
  };

  return (
    <Form
      form={form}
      layout="inline"
      style={{ marginBottom: 16 }}
    >
      <Form.Item name="jobTitle" label="Job Title">
        <Input placeholder="e.g. Developer" style={{ width: 200 }} />
      </Form.Item>

      <Form.Item name="levelName" label="Level">
        <Input placeholder="e.g. Senior" style={{ width: 150 }} />
      </Form.Item>

      <Form.Item name="minCapacity" label="Min Capacity (%)">
        <InputNumber min={0} max={100} style={{ width: 120 }} />
      </Form.Item>

      <Form.Item>
        <Space>
          <Button
            type="primary"
            icon={<SearchOutlined />}
            onClick={handleSearch}
            loading={loading}
          >
            Search
          </Button>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>
            Reset
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};