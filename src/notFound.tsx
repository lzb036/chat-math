import React from 'react';
import { Result } from 'antd';

const App: React.FC = () => (
  <Result
    status="404"
    title="404"
    subTitle="导航到了未知页面！"
  />
);

export default App;