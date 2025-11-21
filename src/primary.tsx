import React, { useState, useRef } from 'react';
import { Upload, Modal, List, Card, ConfigProvider, Space, Button, Statistic } from 'antd';
import type { GetProp, UploadFile, UploadProps } from 'antd';
import {PlusCircleTwoTone} from '@ant-design/icons'
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import Error2 from './assets/错题2.png'
import { createStyles } from 'antd-style';

type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

const {Meta}=Card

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

const App: React.FC = () => {
  const { styles } = useStyle();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [cropModalVisible, setCropModalVisible] = useState(false);
  const [src, setSrc] = useState<string>();
  const [crop, setCrop] = useState({ 
    unit: '%', // 使用百分比单位
    width: 50, // 初始宽度为图片的50%
    height: 50 // 初始高度为图片的50%
  });
  const imageRef = useRef<HTMLImageElement>(null);
  const originFileRef = useRef<File>();

  //错题集数据
  const [data,setData] = useState([
    {
      title:'错题1',
      text:'错题1的描述'
    },
    {
      title:'错题2',
      text:'错题2的描述'
    },
    {
      title:'错题3',
      text:'错题3的描述'
    },
    {
      title:'错题4',
      text:'错题4的描述'
    },
    {
      title:'错题5',
      text:'错题5的描述'
    },
    {
      title:'错题6',
      text:'错题6的描述'
    },
    {
      title:'错题7',
      text:'错题7的描述'
    },
    {
      title:'错题8',
      text:'错题8的描述'
    }
  ])

  // 处理文件选择
  const beforeUpload: UploadProps['beforeUpload'] = (file) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setSrc(reader.result as string);
      setCropModalVisible(true);
      originFileRef.current = file;
    };
    return false;
  };

  // 执行裁剪
  const handleCrop = () => {
    if (!imageRef.current) return;

    const canvas = document.createElement('canvas');
    const scaleX = imageRef.current.naturalWidth / imageRef.current.width;
    const scaleY = imageRef.current.naturalHeight / imageRef.current.height;

    // 根据单位计算实际像素值
    const calcSize = (value: number, unit: '%' | 'px', base: number) => {
      return unit === '%' ? (base * value) / 100 : value;
    };

    const width = calcSize(crop.width, crop.unit, imageRef.current.naturalWidth);
    const height = calcSize(crop.height, crop.unit, imageRef.current.naturalHeight);
    const x = calcSize(crop.x, crop.unit, imageRef.current.naturalWidth);
    const y = calcSize(crop.y, crop.unit, imageRef.current.naturalHeight);

    canvas.width = width;
    canvas.height = height;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(
      imageRef.current,
      x * scaleX,
      y * scaleY,
      width * scaleX,
      height * scaleY,
      0,
      0,
      width,
      height
    );

    canvas.toBlob(blob => {
      if (!blob || !originFileRef.current) return;

      const croppedFile = new File([blob], originFileRef.current.name, {
        type: 'image/jpeg',
        lastModified: Date.now()
      });

      const newFile: UploadFile = {
        uid: `${Date.now()}`,
        name: croppedFile.name,
        status: 'done',
        url: URL.createObjectURL(croppedFile),
      };

      setFileList(prev => [...prev, newFile]);
      setCropModalVisible(false);
    }, 'image/jpeg', 0.9);
  };

  const uploadProps: UploadProps = {
    onRemove: (file) => {
      setFileList(fileList.filter(item => item.uid !== file.uid));
      return false;
    },
    fileList,
    listType: "picture-card",
  };

  return (
    <div style={{width:"100%",height:"100%",overflow:'hidden'}}>

    <div style={{display:'flex',width:'100%',alignItems:"center",gap:'30px',justifyContent:'space-between'}}>
        <ConfigProvider
          button={{
            className: styles.linearGradientButton,
          }}
        >
          <Space>
            <Button style={{margin:'20px'}} type="primary" size="large" icon={<PlusCircleTwoTone />}>
              添加错题
            </Button>
          </Space>
        </ConfigProvider>
        <h1>小学数学错题</h1>
        <div style={{display:'flex',gap:'50px',justifyContent:'center',paddingRight:'50px'}}>
              <Card variant="outlined">
                  <Statistic
                  title={<span style={{ fontSize: '20px',display:'flex',justifyContent:"center",color:'#1677FF' }}>基础题</span>}
                  value={10}
                  valueStyle={{ color: '#1677FF',fontSize:'40px' }}
                  suffix="题"
                  />
              </Card>
              <Card variant="outlined">
                  <Statistic
                  title={<span style={{ fontSize: '20px',display:'flex',justifyContent:"center",color:'#FAAD14' }}>中等题</span>}
                  value={20}
                  valueStyle={{ color: '#FAAD14',fontSize:'40px' }}
                  suffix="题"
                  />
              </Card>
              <Card variant="outlined">
                  <Statistic
                  title={<span style={{ fontSize: '20px',display:'flex',justifyContent:"center",color:'#FF4D4F' }}>困难题</span>}
                  value={30}
                  valueStyle={{ color: '#FF4D4F',fontSize:'40px' }}
                  suffix="题"
                  />
              </Card>
        </div>
    </div>

      {/*<Upload
        {...uploadProps}
        beforeUpload={beforeUpload}
        accept="image/*"
      >
        {fileList.length < 5 && '+ Upload'}
      </Upload>

      <Modal
        title="自由裁剪（可拖动调整大小）"
        open={cropModalVisible}
        onCancel={() => setCropModalVisible(false)}
        onOk={handleCrop}
        okText="确认裁剪"
        cancelText="取消"
        width="80%"
        destroyOnClose
      >
        {src && (
          <ReactCrop
            crop={crop}
            onChange={(c) => setCrop(c)}
            keepSelection // 保持裁剪区域可见
            minWidth={100} // 最小宽度（像素）
            minHeight={100} // 最小高度（像素）
          >
            <img
              ref={imageRef}
              src={src}
              alt="裁剪目标"
              style={{ 
                maxWidth: '100%',
                maxHeight: '70vh' // 限制最大高度
              }}
            />
          </ReactCrop>
        )}
      </Modal>*/}

    
    
    
    <List
      style={{padding:'15px'}}
      grid={{ gutter: 16, column: 3 }}
      dataSource={data}
      renderItem={(item) => (
        <List.Item>
          <Card
                hoverable
                style={{ width: '100%' }}
                cover={<img alt="错题" src={Error2} />}
            >
                <Meta title={item.title} description={item.text} />
          </Card>
        </List.Item>
      )}
    />
    

    </div>
  );
};

export default App;