
import React,{useState} from 'react';
import { UserOutlined,LockOutlined } from '@ant-design/icons';
import { Input,Button,ConfigProvider,Space,message } from 'antd';
import { createStyles } from 'antd-style';
import './login.css'
import UserAvator from './assets/user.jpg'
import { useNavigate } from 'react-router-dom';


const useStyle = createStyles(({ prefixCls, css }) => ({
    linearGradientButton: css`
      &.${prefixCls}-btn-primary:not([disabled]):not(.${prefixCls}-btn-dangerous) {
        > span {
          position: relative;
        }
  
        &::before {
          content: '';
          background: linear-gradient(135deg, #6253e1, #04befe);
          position: absolute;
          inset: -1px;
          opacity: 1;
          transition: all 0.3s;
          border-radius: inherit;
        }
  
        &:hover::before {
          opacity: 0;
        }
      }
    `,
  }));


const Demo: React.FC = () => {

    const navigate = useNavigate();

    const { styles } = useStyle();
    const [username, setUsername] = useState('admin');
    const [password, setPassword] = useState('123456');

    const handleLogin = async () => {
        try {
            const response = await fetch('http://192.168.1.188:9999/api/v1/base/access_token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    username:username,
                    password:password
                 }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                message.error('登录失败！')
            }

            const data = await response.json();
            localStorage.setItem('token',data.data.access_token)
            navigate('/home')
            message.success('登录成功！')
        } catch (error) {
            message.error('登录失败！')
        }
    };



    return (
        <div className="main">
            <div className='form'>

                <img className='head' src={UserAvator} alt="头像" />

                <Input
                 value={username}
                 onChange={(e) => setUsername(e.target.value)}
                 style={{width:'80%',marginTop:'30px'}}
                 maxLength={20}
                 size="large" 
                 placeholder="请输入用户名" 
                 prefix={<UserOutlined />} 
                 />
                <Input.Password 
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 style={{width:'80%',marginTop:'30px'}} 
                 maxLength={20} 
                 size='large' 
                 placeholder="请输入密码" 
                 prefix={<LockOutlined />} 
                 />
                <ConfigProvider
                    button={{
                        className: styles.linearGradientButton,
                    }}
                >
                    <Space>
                        <Button
                         style={{marginTop:'30px'}} 
                         type="primary" 
                         size="large"
                         onClick={handleLogin}
                         >
                        登录
                        </Button>
                    </Space>
                </ConfigProvider>
            </div>
        </div>
    )};


export default () => (
    <Demo />
);
