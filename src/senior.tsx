import React, { useState, useRef } from 'react';
import { Upload, Modal } from 'antd';
import type { UploadFile, UploadProps } from 'antd';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

const App: React.FC = () => {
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
    <div>

      senior

      <Upload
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
    </Modal>
    </div>
  );
};

export default App;