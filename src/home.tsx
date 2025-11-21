import React, { useState,useRef, useEffect } from 'react';
import { App, Layout,Button,type GetProp, type GetRef,Flex,Space,List, Tooltip, Drawer,type NotificationArgsProps,Card,Select,Image, Skeleton, Divider, Popconfirm, PopconfirmProps, Collapse, Modal } from 'antd';
import { Sender,Attachments, AttachmentsProps,Bubble,XStream,Welcome } from '@ant-design/x';
import { CloudUploadOutlined, LinkOutlined,CodeOutlined, CopyOutlined,FileOutlined,MoreOutlined, EditOutlined } from '@ant-design/icons';
import { v4 as uuidv4 } from 'uuid';
import MarkdownWithLatex from './MarkdownWithLatex';
import copy from 'copy-to-clipboard';
import userAvatar from './assets/user.jpg'; // 导入用户头像
import aiAvatar from './assets/logo.png';// 导入AI头像
import ChatSign from './assets/GPTs.png'//历史记录图标
import SiderIcon from './assets/sider.png'//侧边栏控制按钮图标
import AddChat from './assets/add.png'//新增对话控制按钮图标
import Setting from './assets/setting.png'//设置按钮图标
import Note from './assets/note.png'//错题集图标
import Delete from './assets/delete.png'//清空图标
import './home.css'
import InfiniteScroll from 'react-infinite-scroll-component';
import { useNavigate } from 'react-router-dom';

const { Footer, Content } = Layout;

const {Meta}=Card

const contentStyle: React.CSSProperties = {
  textAlign: 'center',
  padding:'20px',
  
};

const footerStyle: React.CSSProperties = {
  textAlign: 'center',
  minHeight:'10%',
  maxHeight:'40%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
};

//与对话列表相关
const rolesAsObject: GetProp<typeof Bubble.List, 'roles'> = {
  ai: {
    placement: 'start',
    avatar: { 
      icon: <img src={aiAvatar} alt="AI Avatar" style={{ width: '30px', height: '30px', borderRadius: '50%' }} />
      , style: {  } },
    typing: { step: 5, interval: 20 },
    style: {
      maxWidth: '80%',
    },
  },
  user: {
    placement: 'end',
    avatar: { 
      icon:<img src={userAvatar} alt="User Avatar" style={{ width: '30px', height: '30px', borderRadius: '50%' }} /> 
      , style: {  } },
  },
};

type NotificationPlacement = NotificationArgsProps['placement'];

const selectTheme = (value: string) => {
  console.log(value);
};


const Demo: React.FC = () => {

  
  


  //使用uuid获取chatId
  const getChatId=()=>{
     return uuidv4();
  }

  const navigate = useNavigate();


//获取对话目录列表
const getChatContent = async () => {
  try {
    if(contentLoading){
      return
    }
    setContentLoading(true)
      const response = await fetch(path+'/chat/histories', {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
              'token':token
          },
          body: JSON.stringify({ 
            appId: appId,
            offset: data.length,
            pageSize: 10,
            source: "api"
           }),
      });

      if (!response.ok) {
        setContentLoading(false)
          const errorData = await response.json();
          console.log("获取对话目录列表失败："+errorData.message);
      }

      const result = await response.json();
      setContentLoading(false)

      console.log('获取对话目录列表成功：', result.data.data.list);

      setChatId(getChatId())

      result.data.data.list.forEach(item=>{
        data.push({
          chatId:item.chatId,
          updateTime:item.updateTime,
          appId:item.appId,
          title:item.title
        })
      })

      setDataPage(result.data.data.total)


  } catch (error) {
    setContentLoading(false)
      console.error('获取对话目录列表失败：', error);
  }
};

  //初始化输入框内容
  const [value, setValue] = useState<string>('');

  const [code,setCode]=useState<string>('')
  
  //初始化加载标记
  const [loading, setLoading] = useState<boolean>(false);

  //和文件上传有关的
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<GetProp<AttachmentsProps, 'items'>>([]);
  const attachmentsRef = useRef<GetRef<typeof Attachments>>(null);
  const senderRef = useRef<GetRef<typeof Sender>>(null);

  //和对话列表有关
  const listRef = useRef<GetRef<typeof Bubble.List>>(null);

  const [messages, setMessages] = useState<any[]>([]); // 将消息存储在状态中

  // 控制按钮的显示
  const [showButtons, setShowButtons] = useState<boolean>(false);

  const [openCode, setOpenCode] = useState(false);

  const [openSide, setOpenSide] = useState(false);

  const [openSetting, setOpenSetting] = useState(false);

  const [isClearTip, setIsClearTip] = useState(false);

  //确认清空所有会话记录
  const clearSure=()=>{
    setIsClearTip(false)
    clearChat()
  }




  //存储baseurl
  const path= 'http://192.168.1.188:9999/api/v1'
  //存储token
  const [token,setToken] =useState('')

  useEffect(() => {
    let access_token=localStorage.getItem('token')
    if(!access_token){
      navigate('/login')
      return
    }
    setToken(access_token)
    // 组件挂载时获取对话目录列表
    if(token){
      getChatContent();
    }
  }, [token]); // 空依赖数组表示只在组件挂载时执行

  //存储appId
  const appId='67d5513dabf5467a95ebae88'
  //存储当前chatId
  const [chatId,setChatId]=useState<string>('')

  //与历史记录有关
  const [data, setData] = useState<any[]>([]);
  const [dataPage, setDataPage] = useState(0);

  const [contentLoading,setContentLoading] =useState(false)



  // 处理流式响应
  const handleStreamResponse = async (response: Response) => {
    const reader = XStream({ readableStream: response.body }).getReader();
    let aiReplyContent = '';
    let aiReplyThinkContent=''
    try {
      let code=''
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        try {
          const chunk = value.data.slice(6);
          const next=value.data.slice(8)

          if(next==='flowResponses'||next==='toolResponse'||next==='answer'||chunk===' [DONE]'||next==='toolParams'||next==='flowNodeStatus'||next==='toolCall'){
            continue
          }


          const data = JSON.parse(chunk)

          if(data.choices){
              if(data.choices[0].delta.content){
                aiReplyContent+=data.choices[0].delta.content
              }else if(data.choices[0].delta.reasoning_content){
                aiReplyThinkContent+=data.choices[0].delta.reasoning_content
              }
          }

          if(data.tool){
            code+=data.tool.params
          }

          if(aiReplyThinkContent!==''||aiReplyContent!==''){
            //去除加载效果
            setMessages(prevMessages => {
              const updatedMessages = [...prevMessages];
              const lastMessage = updatedMessages[updatedMessages.length - 1];
              lastMessage.loading=false
              return updatedMessages;
            });
          }
          
          setMessages(prevMessages => {
            const updatedMessages = [...prevMessages];
            const lastMessage = updatedMessages[updatedMessages.length - 1];
            if (lastMessage.role === 'ai') {
              lastMessage.thinkContent[0].children=aiReplyThinkContent
              lastMessage.content = aiReplyContent;
              lastMessage.code=code
            }
            return updatedMessages;
          });
  
        } catch (parseError) {
          console.error("JSON 解析错误:", parseError);
        }
      }
    } finally {
      reader.releaseLock();
      setLoading(false);
    }
  };

  const { notification, message } = App.useApp();

   // 修改openNotification函数
   const openNotification = (
    placement: NotificationPlacement,
    type: 'info' | 'success' | 'error' | 'warning',
    title: string,
    text: string
  ) => {
    notification[type]({
      message: title,
      description: text,
      placement,
    });
  };

  const isImageFile=(filename:String)=> {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff', '.svg', '.webp'];
    const extension = filename.slice(filename.lastIndexOf('.')).toLowerCase();
    return imageExtensions.includes(extension);
  }

  //新建会话
  const createNewChat=()=>{

    let is=true
    data.forEach(item=>{
      if(item.chatid===chatId){
        is=false
      }
    })
    if(is){
      setData([])
      setDataPage(0)
      const newData={
        title:'新建会话',
        appId:appId
      }
      setData([newData,...data])
    }
  }

  const getChatList = async(item:string,type:String)=>{

    setChatId(item)
    setMessages([])
    try {
        const response = await fetch(path+'/chat/records', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'token':token
            },
            body: JSON.stringify({ 
              appId: appId,
              chatId:item,
              offset: 0,
              pageSize: 100,
              loadCustomFeedbacks: true
             }),
        });
  
        if (!response.ok) {
            const errorData = await response.json();
            console.log("获取对话消息失败："+errorData.message);
        }
  
        const result = await response.json();
  
        console.log('获取对话消息成功：', result.data.data.list);
  
        let tempMessages=[]

        result.data.data.list.forEach(p=>{
          if(p.obj==='AI'){
            tempMessages.push({
              role: 'ai',
              content: (p.value[0].text?p.value[0].text.content:'')+(p.value.length===2?p.value[1].text.content:'')+(p.value.length===3?p.value[2].text.content:''),
              loading: false,
              thinkContent:[{
                key:'1',
                label:'思考内容',
                children:(p.value[0].reasoning?p.value[0].reasoning.content:'')
              }],
              code:(p.value[0].tools?p.value[0].tools[0].params:'')
            })
          }else{
            tempMessages.push({
              role: 'user',
              content: (p.value[0].text?removeTagsAndContent(p.value[0].text.content):''),
              imageElements: p.value[0].text?extractImageUrls(p.value[0].text.content).map(url => 
                <Image key={url} src={url} alt="Uploaded Image" style={{maxWidth:'200px',height: 'auto',padding:'5px' }} />
            ):'',
              fileElements:'',
            })
          }
          setMessages([...tempMessages])

        })
  
    } catch (error) {
      setContentLoading(false)
        console.error('获取对话信息列表失败：', error);
    }
  }

  //清空历史记录
  const clearChat= async () => {
    try {
        const response = await fetch(path+`/chat/histories/clear?appId=${appId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'token':token
            }
        });


        if (!response.ok) {
          const errorData = await response.json();
          console.log('清空历史记录失败')
      }

        const data = await response.json();
        console.log('清空历史记录成功！')
        setMessages([])
        setData([])
        setDataPage(0)
        getChatContent()

    } catch (error) {
        console.log('清空历史记录失败！')
    }
  };

  //删除指定会话
  const deleteChat = async (id:string) => {
    try {
        const response = await fetch(path+`/chat/history/delete?appId=${appId}&chatId=${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'token':token
            }
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.log('删除指定会话失败')
        }

        const data = await response.json();
        console.log('删除会话成功')
        console.log(id,chatId)
        if(id===chatId){
          setMessages([])
        }
        setData([])
        setDataPage(0)
        getChatContent()

    } catch (error) {
        console.log('删除指定会话失败')
    }
  };

  //点击确认按钮
  const confirm=(id:string) => {
    console.log('这是confirm中的i的：',id)
    deleteChat(id)
  };


  //点击取消按钮
  const cancel=() => {
    console.log('取消删除')
  };


  const extractImageUrls = (input: string): string[] => {
    const regex = /<image_url>\s*([\s\S]*?)\s*<\/image_url>/g;
    const matches: string[] = [];
    let match;
  
    while ((match = regex.exec(input)) !== null) {
      matches.push(match[1].trim());
    }
  
    return matches;
  };

  //将<file_content></file_content>和<image_url></image_url>标签和包裹的内容进行替换成''让其隐藏
  const removeTagsAndContent = (input: string): string => {
    const regex = /<file_content>[\s\S]*?<\/file_content>|<image_url>[\s\S]*?<\/image_url>/g;
    return input.replace(regex, '');
  };



  return (
    <Layout style={{
      borderRadius: 8,
      overflow: 'hidden',
      width: '100%',
      height: '100vh',
      display: 'grid',
      gridTemplateColumns: openSide ? '300px 1fr' : '1fr',
      transition: 'grid-template-columns 0.3s linear',
      backgroundColor: '#f0f2f5', // 直接添加样式
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)', // 直接添加样式
    }}>

      <Modal title="确认清空会话" okText="确认" cancelText="取消" open={isClearTip} onOk={clearSure} onCancel={()=>setIsClearTip(false)}>

      </Modal>

      <Drawer
          title="运行代码如下"
          placement='right'
          closable={false}
          onClose={()=>setOpenCode(false)}
          open={openCode}
        >
          <MarkdownWithLatex markdownContent={code} />
      </Drawer>

      <Drawer
          title="设置"
          placement='left'
          closable={false}
          onClose={()=>setOpenSetting(false)}
          open={openSetting}
        >

          <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',justifyContent:'space-between'}}>
            <div style={{width:'100%',display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',gap:'20px'}}>
              <Card
                    hoverable
                    style={{ width: '100%' }}
                    cover={<img alt="头像" src={userAvatar} />}
              >
                  <Meta title="小熊叮当" description="我们的征途是星辰大海！" />
              </Card>

              <Select
                defaultValue="light"
                style={{ width: '200px' }}
                onChange={selectTheme}
                options={[
                  { value: 'system', label: '跟随系统' },
                  { value: 'light', label: '光明模式' },
                  { value: 'dark', label: '黑暗模式' },
                ]}
              />
            </div>

            <Button type="primary" size="large" danger>退出登录</Button>

          </div>

      </Drawer>

    <div style={{height:'100%',background:'#EBEBEB',transition: 'all 0.3s linear',display:openSide?'flex':'none',flexDirection:'column',justifyContent:'space-between',paddingBottom:'20px' }}>
      <div className="scrollable-list" id='scrollableDiv' style={{height:'75%',overflowY:'auto'}}>
      
      <InfiniteScroll
        dataLength={data.length}
        next={getChatContent}
        hasMore={data.length < dataPage}
        loader={<Skeleton avatar paragraph={{ rows: 1 }} active />}
        endMessage={<Divider plain>这是全部的会话记录了</Divider>}
        scrollableTarget="scrollableDiv"
      >

    <List
      style={{height:'100%'}}
        itemLayout="horizontal"
        dataSource={data}
        renderItem={(item) => (
            <Tooltip trigger={'hover'} placement="right" title={item.title}>
              <List.Item
              className="clickable-item"
              style={{}}
              onClick={()=>getChatList(item.chatId,'click')}
              >
            <List.Item.Meta
              avatar={<img src={ChatSign}/>}
              title={
                <div style={{
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '80%'
                }}>
                  {item.title}
                </div>
              }
              style={{display:'flex',alignItems:'center',transition: 'all 0.2s linear',justifyContent:'center'}}
            />
          <div onClick={(e) => e.stopPropagation()}>
              <Popconfirm
                title="确认删除此会话？"
                onConfirm={() => confirm(item.chatId)}
                onCancel={() => cancel()}
                okText="确认"
                cancelText="取消"
              >
                <MoreOutlined 
                  style={{ width: '25px', height: '25px' }}
                  onClick={(e) => e.stopPropagation()} 
                />
              </Popconfirm>
          </div>

          </List.Item>
          </Tooltip>
        )}
      />

      </InfiniteScroll>

      </div>



      {/*新建对话、伸缩侧边栏按钮 */}
        <div style={{display:'flex',flexDirection:'column',gap:'10px',alignItems:'center',transition: 'all 0.2s linear'}}>
        <Tooltip placement="right" title={'设置'}>
            <Button onClick={()=>setOpenSetting(true)}>
              <img src={Setting} style={{width:'20px'}}></img>
            </Button>
          </Tooltip>
          <Tooltip placement="right" title={'清空会话'}>
            <Button onClick={()=>setIsClearTip(true)}>
              <img src={Delete} style={{width:'20px'}}></img>
            </Button>
          </Tooltip>
          <Tooltip placement="right" title={'新建对话'}>
            <Button onClick={()=>createNewChat()}>
              <img src={AddChat} style={{width:'20px'}}></img>
            </Button>
          </Tooltip>
          <Button onClick={()=>setOpenSide(false)}>
            <img src={SiderIcon} style={{width:'20px'}} />
          </Button>
        </div>

    </div>
      
      <Layout>

        <Content style={contentStyle}>

        <div style={{display:'flex',gap:'10px',alignItems:'center',justifyContent:'start', transition: 'all 0.2s linear'}}>
          
          
          <Button style={{display:openSide?'none':'flex'}} onClick={()=>setOpenSide(true)}>
            <img src={SiderIcon} style={{width:'20px'}} />
          </Button>
          
          <Tooltip placement="bottom" title={'查看错题集'}>
            <Button>
              <img src={Note} style={{width:'20px'}} />
            </Button>
          </Tooltip>
        </div>
          
        <Flex vertical gap="small" style={{ height: '100%', overflow: 'auto' }}>
            
        {messages.length === 0 ? (
          <Welcome
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              borderStartStartRadius: 10,
              background: 'transparent',
              marginTop: '20%',
            }}
            variant="borderless"
            icon={<img src={aiAvatar} alt="Welcome Icon" style={{ width: 55, height: 55 }} />}
            title="你好，我是ChatMATH"
            description="我可以解答你的所有数学难题"
          />
        ) :(
        <Bubble.List
            ref={listRef}
            style={{ maxHeight: '100%', overflowY: 'auto' }}
            roles={rolesAsObject}
            items={Array.from(messages).map((data) => {
              const isAI = data.role=='ai';
              const content =data.content;
              return { 
                loading:isAI?data.loading : false,
                header:isAI ? 'ChatMATH' : '小熊叮当',
                role: isAI ? 'ai' : 'user', 
                content: 
                <div
                style={{ fontFamily: '楷体', fontSize: '20px' }}
                onMouseEnter={() => setShowButtons(true)}
                onMouseLeave={() => setShowButtons(false)}
                >
                  <Collapse style={{textAlign:'left'}} items={data.thinkContent} bordered={false} defaultActiveKey={['1']} />
                  <MarkdownWithLatex markdownContent={content} />
                  {data.imageElements && data.imageElements.map(element => element)}
                  {data.fileElements&&data.fileElements.map(element=>element)}
                  {showButtons && isAI && (
                  <Space
                    size="small"
                    style={{
                      position: 'absolute',
                      bottom: '0',
                      right: '0',
                      backgroundColor: 'rgba(255, 255, 255, 0.8)', // 可选，设置背景色
                      borderRadius: '10px', // 可选，设置圆角
                    }}
                  >
                    <Button type="text" icon={<CodeOutlined />} onClick={()=>{
                      if(data.code!==''){
                        let result=JSON.parse(data.code).code
                        setCode(`\`\`\`python\n${result}\n\`\`\``)
                        setOpenCode(true)
                      }else{
                        setCode('无运行代码可显示')
                        setOpenCode(true)
                      }
                    }}>查看代码</Button>
                    <Button type="text" icon={<CopyOutlined />} onClick={() => {
                      copy(content)
                      message.success('复制成功！')
                    }}>复制</Button>
                    <Button type="text" icon={<EditOutlined />} onClick={() => {
                      
                    }}>加入错题</Button>
                  </Space>
                  )}
                </div>,
              };
            })}
          />
            )}
          </Flex>

        </Content>


        <Footer style={footerStyle}>
          <Sender
          //和文件上传有关的
          ref={senderRef}
          header={
            <Sender.Header
              open={open}
              onOpenChange={setOpen}
              forceRender
            >
              <Attachments
                ref={attachmentsRef}
                beforeUpload={() => false}
                items={items}
                onChange={({ fileList }) => setItems(fileList)}
                placeholder={(type) =>
                  type === 'drop'
                    ? { title: '拖拽上传' }
                    : {
                        icon: <CloudUploadOutlined />,
                        title: '上传文件',
                        description: '点击文件上传图标或者粘贴文件进行上传',
                      }
                }
                getDropContainer={() => senderRef.current?.nativeElement}
              />
            </Sender.Header>
          }
          prefix={
            <Button
              type="text"
              icon={<LinkOutlined />}
              onClick={() => {
                setOpen(!open);
              }}
            />
          }
          onPasteFile={(_, files) => {
            for (const file of files) {
              attachmentsRef.current?.upload(file);
            }
            setOpen(true);
          }}

            //shif+enter就是发送，shift+enter就是换行
            submitType='enter'

            placeholder='请给ChatMATH发送消息，它会解答你的数学难题'

            loading={loading}
            value={value}

            //修改输入框中的值，也就是实时更新输入框中的值，去掉就不能修改输入框中的值
            onChange={(v) => setValue(v)}
            //发送
            onSubmit={async () => {
              setOpen(false)
              if(data.length==0){
                createNewChat()
              }
              setLoading(true);
              try {
                const uploadedFileUrls = await Promise.all(
                  items.map(async (item) => {
                    const formData = new FormData();
                    formData.append('file', item.originFileObj as File);
                    formData.append('expires', '3600');

                    const uploadResponse = await fetch(path+'/minio/buckets/nextchat/upload', {
                      method: 'POST',
                      headers: {
                        'token': token,
                      },
                      body: formData,
                    });

                    if (!uploadResponse.ok) {
                      throw new Error(`文件上传失败: ${uploadResponse.status} ${await uploadResponse.text()}`);
                    }

                    const uploadData = await uploadResponse.json();
                    console.log("上传成功");
                    return {
                      url: uploadData.data.original_url,
                      filename: uploadData.data.original_filename,
                    };
                  })
                );

                const userMessage = {
                  role: 'user',
                  content: value,
                  imageElements: uploadedFileUrls.map(file => 
                      <Image key={file.url} src={file.url} alt="Uploaded Image" style={{display:isImageFile(file.filename)?'flex':'none',maxWidth:'200px',height: 'auto',padding:'5px' }} />
                  ),
                  fileElements:uploadedFileUrls.map(file => 
                    <div key={file.url} style={{ display:!isImageFile(file.filename)?'flex':'none',alignItems: 'center', marginBottom: '10px',padding:'5px' }}>
                      <FileOutlined style={{ fontSize: '24px', marginRight: '8px' }} />
                      <a href={file.url} target="_blank" rel="noopener noreferrer">
                        {file.filename}
                      </a>
                    </div>
                  ),
                };

                const aiMessage = {
                  role: 'ai',
                  content: '',
                  loading: true,
                  code:'',
                  thinkContent:[
                    {
                      key:'1',
                      label:'思考内容',
                      children:''
                    }
                  ],
                };

                setMessages([...messages, userMessage, aiMessage]);
                setValue('');
                setItems([]);

                try {
                  const response = await fetch(path+'/chat/completions', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'token': token,
                    },
                    body: JSON.stringify({            
                    messages: [{ 
                                role: "user", 
                                content: [
                                  { 
                                    type: "text",
                                    text: value
                                  },
                                  ...uploadedFileUrls.map(file => {
                                    const isImage = isImageFile(file.filename); // 判断文件是否是图片
                                    return {
                                      type: isImage ? "image_url" : "file_url", // 动态设置类型
                                      ...(isImage ? {} : { name: file.filename }), // 如果不是图片，添加 name 参数
                                      ...(isImage?{
                                        image_url:{url:file.url}
                                      }:{url:file.url})
                                    };
                                  })
                                ]
                              }],
                      appId: appId,
                      chatId: chatId,
                      detail: true,
                      stream: true,
                    }),
                  });

                  if (!response.ok) {
                    throw new Error(`HTTP 错误! 状态: ${response.status}`);
                  }

                  await handleStreamResponse(response);
                } catch (error) {
                  console.error('获取数据出错:', error);
                  message.error(`请求失败！ ${error.message}`);
                }

              } catch (error) {
                console.error('出错:', error);
                message.error(`操作失败！ ${error.message}`);
              } finally {
                setLoading(false);
              }
            }}


            onCancel={() => {
              openNotification('topRight','warning','系统提示','此功能正在开发')
            }}
          />
        </Footer>
      </Layout>
    </Layout>
  );
};


export default () => (
    <Demo />
);
