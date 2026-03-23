# GIS登录应用系统

基于Node.js + Express + MySQL的B/S架构GIS应用，集成OpenStreetMap地图展示功能。

## 功能特性

- 用户登录认证系统
- 密码加密存储（bcrypt）
- Session会话管理
- 基于OpenStreetMap的GIS地图界面
- 响应式设计

## 技术栈

- **后端**: Node.js + Express
- **数据库**: MySQL
- **前端**: 原生HTML/CSS/JavaScript
- **地图**: Leaflet.js + OpenStreetMap

## 项目结构

```
gis-login-app/
├── config/
│   ├── database.js      # 数据库连接配置
│   └── init.sql         # 数据库初始化脚本
├── routes/
│   └── auth.js          # 登录认证路由
├── public/
│   ├── login.html       # 登录页面
│   └── map.html         # GIS地图页面
├── server.js            # Express服务器主文件
└── package.json         # 项目依赖配置
```

## 安装步骤

### 1. 安装依赖

```bash
cd gis-login-app
npm install
```

### 2. 配置MySQL数据库

修改 `config/database.js` 中的数据库密码：

```javascript
password: 'your_password'  // 改为你的MySQL密码
```

### 3. 初始化数据库

在MySQL中执行初始化脚本：

```bash
mysql -u root -p < config/init.sql
```

或者在MySQL命令行中：

```sql
source config/init.sql;
```

### 4. 创建测试用户

需要手动创建用户，因为密码需要加密。可以使用以下Node.js脚本：

```javascript
const bcrypt = require('bcrypt');
bcrypt.hash('admin123', 10).then(hash => console.log(hash));
```

然后将生成的hash插入数据库：

```sql
INSERT INTO users (username, password) VALUES ('admin', '生成的hash值');
```

### 5. 启动服务器

```bash
npm start
```

或使用开发模式（自动重启）：

```bash
npm run dev
```

## 使用说明

1. 访问 `http://localhost:3000`
2. 使用创建的用户名和密码登录
3. 登录成功后自动跳转到GIS地图页面
4. 地图默认显示北京市中心位置

## API接口

- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出
- `GET /api/auth/check` - 检查登录状态

## 安全说明

- 密码使用bcrypt加密存储
- Session密钥需要修改（server.js中的secret）
- 生产环境建议启用HTTPS
- 建议配置环境变量管理敏感信息

## 许可证

ISC
