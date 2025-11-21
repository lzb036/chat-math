import React, { useState } from 'react';
import { Card, Statistic } from 'antd';
import Primary from './assets/primary.png'
import Junior from './assets/junior.png'
import Senior from './assets/senior.png'
import { useNavigate } from 'react-router-dom';

const {Meta}=Card

const App: React.FC = () => {

    const navigate = useNavigate();


  return (
    <div style={{width:'100%',height:"100%",overflow:'auto'}}>
        <div style={{display:'flex',gap:'140px',justifyContent:'center',marginTop:'30px',marginBottom:'30px'}}>
            <Card onClick={()=>navigate('/note/primary')} variant="outlined">
                <Statistic
                title="小学数学总错题数"
                value={100}
                valueStyle={{ color: '#3f8600',fontSize:'40px' }}
                suffix="题"
                />
            </Card>
            <Card onClick={()=>navigate('/note/junior')} variant="outlined">
                <Statistic
                title="初中数学总错题数"
                value={200}
                valueStyle={{ color: '#3f8600',fontSize:'40px' }}
                suffix="题"
                />
            </Card>
            <Card onClick={()=>navigate('/note/senior')} variant="outlined">
                <Statistic
                title="高中数学总错题数"
                value={300}
                valueStyle={{ color: '#3f8600',fontSize:'40px' }}
                suffix="题"
                />
            </Card>
        </div>
        <div style={{display:'flex',gap:'50px',justifyContent:'center'}}>
            <Card
                onClick={()=>navigate('/note/primary')}
                hoverable
                style={{ width: '250px' }}
                cover={<img alt="头像" src={Primary} />}
            >
                <Meta title="小学数学" description="错题集" />
            </Card>
            <Card
                onClick={()=>navigate('/note/junior')}
                hoverable
                style={{ width: '250px' }}
                cover={<img alt="头像" src={Junior} />}
            >
                <Meta title="初中数学" description="错题集" />
            </Card>
            <Card
                onClick={()=>navigate('/note/senior')}
                hoverable
                style={{ width: '250px' }}
                cover={<img alt="头像" src={Senior} />}
            >
                <Meta title="高中数学" description="错题集" />
            </Card>
        </div>
    </div>
  );
};

export default App;