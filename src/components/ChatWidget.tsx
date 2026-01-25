import { useState, useRef, useEffect } from 'react';
import { FloatButton, Drawer, Input, List, Avatar, Spin, Button, Space } from 'antd';
import { CommentOutlined, RobotOutlined, SendOutlined, UserOutlined, CloseOutlined } from '@ant-design/icons';
import api from '@/config/api';
// [1] Import thư viện Markdown
import ReactMarkdown from 'react-markdown';

export const ChatWidget = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'ai', content: string}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/chat', { message: userMsg });
      const aiMsg = res.data.data; 
      setMessages(prev => [...prev, { role: 'ai', content: aiMsg }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: "Xin lỗi, tôi đang gặp sự cố kết nối." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <FloatButton 
        icon={<CommentOutlined />} 
        type="primary" 
        style={{ right: 24, bottom: 30, width: 50, height: 50 }} 
        onClick={() => setOpen(true)}
        tooltip="Trợ lý ảo RMS"
        badge={{ dot: true, color: 'green' }}
      />
      
      <Drawer
        title={
            <Space>
                <RobotOutlined style={{ color: '#1890ff', fontSize: 24 }} />
                <span>Trợ lý AI</span>
            </Space>
        }
        placement="right"
        onClose={() => setOpen(false)}
        open={open}
        width={450} // Tăng độ rộng một chút để dễ đọc
        mask={false}
        styles={{ body: { padding: 0, display: 'flex', flexDirection: 'column' } }}
        extra={<Button type="text" icon={<CloseOutlined />} onClick={() => setOpen(false)} />}
      >
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px', background: '#f5f7fa' }}>
          
          {messages.length === 0 && (
              <div style={{ textAlign: 'center', marginTop: 40, color: '#999' }}>
                  <RobotOutlined style={{ fontSize: 40, marginBottom: 10 }} />
                  <p>Xin chào! Tôi có thể giúp bạn tra cứu nhân sự, dự án...</p>
              </div>
          )}

          <List
            dataSource={messages}
            split={false}
            renderItem={(item) => (
              <List.Item style={{ padding: '8px 0', justifyContent: item.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{ 
                    display: 'flex', 
                    flexDirection: item.role === 'user' ? 'row-reverse' : 'row',
                    alignItems: 'flex-start',
                    maxWidth: '90%'
                }}>
                    <Avatar 
                        icon={item.role === 'user' ? <UserOutlined /> : <RobotOutlined />} 
                        style={{ 
                            backgroundColor: item.role === 'user' ? '#1890ff' : '#fff',
                            color: item.role === 'user' ? '#fff' : '#1890ff',
                            border: '1px solid #d9d9d9',
                            marginLeft: item.role === 'user' ? 8 : 0,
                            marginRight: item.role === 'user' ? 0 : 8,
                            flexShrink: 0
                        }} 
                    />
                    <div style={{ 
                      background: item.role === 'user' ? '#1890ff' : '#fff', 
                      color: item.role === 'user' ? '#fff' : '#333',
                      padding: '8px 14px', 
                      borderRadius: 12,
                      borderTopRightRadius: item.role === 'user' ? 2 : 12,
                      borderTopLeftRadius: item.role === 'user' ? 12 : 2,
                      boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                      fontSize: 14,
                      lineHeight: '1.6' // Tăng chiều cao dòng cho dễ đọc
                    }}>
                      {/* [2] Sử dụng ReactMarkdown để render nội dung */}
                      {item.role === 'ai' ? (
                        <ReactMarkdown
                            components={{
                                // Tùy chỉnh CSS cho các thẻ HTML sinh ra từ Markdown
                                p: ({node, ...props}) => <p style={{ margin: 0, marginBottom: 8 }} {...props} />,
                                ul: ({node, ...props}) => <ul style={{ paddingLeft: 20, margin: '4px 0' }} {...props} />,
                                li: ({node, ...props}) => <li style={{ marginBottom: 4 }} {...props} />,
                                strong: ({node, ...props}) => <strong style={{ color: '#1677ff' }} {...props} /> // In đậm màu xanh
                            }}
                        >
                            {item.content}
                        </ReactMarkdown>
                      ) : (
                        // Tin nhắn của User giữ nguyên text thường
                        item.content
                      )}
                    </div>
                </div>
              </List.Item>
            )}
          />
          <div ref={messagesEndRef} />
          
          {loading && (
             <div style={{ display: 'flex', alignItems: 'center', marginTop: 10, marginLeft: 40 }}>
                 <Spin size="small" style={{ marginRight: 8 }} /> 
                 <span style={{ color: '#888', fontSize: 12 }}>AI đang suy nghĩ...</span>
             </div>
          )}
        </div>
        
        <div style={{ padding: 16, background: '#fff', borderTop: '1px solid #e8e8e8', display: 'flex', gap: 10 }}>
          <Input.TextArea 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onPressEnter={(e) => {
                if(!e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                }
            }}
            placeholder="Nhập câu hỏi..." 
            autoSize={{ minRows: 1, maxRows: 4 }}
            disabled={loading}
          />
          <Button 
            type="primary" 
            shape="circle" 
            icon={<SendOutlined />} 
            onClick={handleSend} 
            loading={loading}
            style={{ flexShrink: 0 }}
          />
        </div>
      </Drawer>
    </>
  );
};