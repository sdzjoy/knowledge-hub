const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const dbDir = path.join(__dirname, '../../data');
const dbPath = path.join(dbDir, 'knowledge.db');

let db = null;

function getDb() {
  if (!db) {
    // Create data directory if it doesn't exist
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
  }
  return db;
}

function initializeDb() {
  const database = getDb();

  // Create tables
  database.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      summary TEXT,
      source TEXT DEFAULT 'manual',
      source_url TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      is_archived INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      color TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS note_tags (
      note_id TEXT NOT NULL,
      tag_id INTEGER NOT NULL,
      PRIMARY KEY (note_id, tag_id),
      FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS note_links (
      source_id TEXT NOT NULL,
      target_id TEXT NOT NULL,
      relationship TEXT,
      PRIMARY KEY (source_id, target_id),
      FOREIGN KEY (source_id) REFERENCES notes(id) ON DELETE CASCADE,
      FOREIGN KEY (target_id) REFERENCES notes(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_notes_source ON notes(source);
    CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at);
    CREATE INDEX IF NOT EXISTS idx_note_tags_note_id ON note_tags(note_id);
    CREATE INDEX IF NOT EXISTS idx_note_tags_tag_id ON note_tags(tag_id);
  `);

  // Check if we need to seed data
  const noteCount = database.prepare('SELECT COUNT(*) as count FROM notes').get();

  if (noteCount.count === 0) {
    console.log('Seeding database with sample data...');
    seedData(database);
  }
}

function seedData(database) {
  const now = new Date().toISOString();

  // Insert sample tags
  const tagInsert = database.prepare('INSERT INTO tags (name, color) VALUES (?, ?)');
  const tags = [
    { name: 'JavaScript', color: '#f7df1e' },
    { name: 'Python', color: '#3776ab' },
    { name: 'AI', color: '#ff6b6b' },
    { name: 'Web开发', color: '#4ecdc4' },
    { name: '数据库', color: '#95e1d3' },
    { name: '架构', color: '#f38181' },
    { name: '机器学习', color: '#aa96da' },
    { name: 'React', color: '#61dafb' }
  ];

  tags.forEach(tag => {
    tagInsert.run(tag.name, tag.color);
  });

  // Insert sample notes
  const noteInsert = database.prepare(`
    INSERT INTO notes (id, title, content, summary, source, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const notes = [
    {
      id: uuidv4(),
      title: 'React Hooks 最佳实践',
      content: `# React Hooks 最佳实践

React Hooks 改变了我们编写组件的方式。以下是一些关键的最佳实践：

## 1. 使用 useCallback 优化性能
当传递回调函数给子组件时，使用 useCallback 可以避免不必要的重渲染。

## 2. useEffect 的依赖数组
始终正确声明 useEffect 的依赖项，避免遗漏导致的 bug。

## 3. 自定义 Hooks
将复杂的逻辑抽取到自定义 Hooks 中，提高代码复用性。

## 4. useState 的函数式更新
当新状态依赖于旧状态时，使用函数式更新确保正确性。`,
      summary: 'React Hooks 的最佳实践指南，包括性能优化、依赖管理和自定义 Hooks 的使用技巧。',
      source: 'manual'
    },
    {
      id: uuidv4(),
      title: 'Python 数据分析工具链',
      content: `# Python 数据分析工具链

Python 在数据分析领域有着丰富的生态系统：

## 核心库
- **NumPy**: 数值计算基础
- **Pandas**: 数据处理和分析
- **Matplotlib/Seaborn**: 数据可视化

## 机器学习
- **Scikit-learn**: 传统机器学习算法
- **TensorFlow/PyTorch**: 深度学习框架

## 数据获取
- **Requests**: HTTP 请求
- **Beautiful Soup**: 网页解析
- **Scrapy**: 爬虫框架

这些工具配合使用可以构建完整的数据分析流程。`,
      summary: 'Python 数据分析生态系统概览，涵盖数据处理、机器学习和数据获取的主流工具。',
      source: 'manual'
    },
    {
      id: uuidv4(),
      title: 'AI 大语言模型应用开发',
      content: `# AI 大语言模型应用开发

大语言模型（LLM）正在改变软件开发的范式。

## 主流模型
- GPT-4: OpenAI 的旗舰模型
- Claude: Anthropic 的对话式 AI
- Gemini: Google 的多模态模型

## 应用场景
1. **智能客服**: 自动回答用户问题
2. **内容生成**: 文章、代码、创意写作
3. **知识提取**: 从文档中提取结构化信息
4. **代码助手**: 辅助编程和调试

## 开发技巧
- Prompt Engineering: 设计有效的提示词
- RAG (检索增强生成): 结合外部知识库
- Fine-tuning: 针对特定任务微调模型
- Function Calling: 让 AI 调用外部工具`,
      summary: '大语言模型在实际应用中的开发指南，包括主流模型介绍、应用场景和开发技巧。',
      source: 'manual'
    },
    {
      id: uuidv4(),
      title: '微服务架构设计原则',
      content: `# 微服务架构设计原则

微服务架构是现代分布式系统的主流设计模式。

## 核心原则
1. **单一职责**: 每个服务专注于一个业务能力
2. **自治性**: 服务独立开发、部署和扩展
3. **去中心化**: 避免单点故障

## 关键技术
- **API Gateway**: 统一入口和路由
- **服务发现**: Consul, Eureka
- **配置中心**: Spring Cloud Config, Apollo
- **消息队列**: RabbitMQ, Kafka
- **链路追踪**: Zipkin, Jaeger

## 挑战
- 分布式事务处理
- 服务间通信复杂度
- 运维难度增加

需要权衡系统复杂度和业务需求。`,
      summary: '微服务架构的核心设计原则、关键技术栈以及实施过程中需要面对的挑战。',
      source: 'manual'
    },
    {
      id: uuidv4(),
      title: 'SQLite 性能优化技巧',
      content: `# SQLite 性能优化技巧

SQLite 是轻量级的嵌入式数据库，但也需要适当优化。

## 索引优化
- 为常用查询字段创建索引
- 避免过多索引影响写入性能
- 使用 EXPLAIN QUERY PLAN 分析查询

## 事务处理
- 批量操作使用事务包裹
- 默认每条 INSERT 都是一个事务，很慢
- BEGIN TRANSACTION 可以显著提升性能

## 配置优化
\`\`\`sql
PRAGMA journal_mode = WAL;  -- 写前日志模式
PRAGMA synchronous = NORMAL;  -- 同步模式
PRAGMA cache_size = -64000;  -- 缓存大小 (KB)
PRAGMA temp_store = MEMORY;  -- 临时表存储在内存
\`\`\`

## 查询优化
- 避免 SELECT *
- 使用 LIMIT 限制结果集
- 合理使用 JOIN 而非多次查询`,
      summary: 'SQLite 数据库的性能优化方法，包括索引、事务、配置和查询优化等方面。',
      source: 'manual'
    },
    {
      id: uuidv4(),
      title: 'Web 前端性能优化清单',
      content: `# Web 前端性能优化清单

前端性能直接影响用户体验和转化率。

## 加载性能
- **代码分割**: 按需加载，减少首屏体积
- **图片优化**: WebP 格式，懒加载，响应式图片
- **CDN**: 静态资源使用 CDN 加速
- **HTTP/2**: 支持多路复用

## 渲染性能
- **虚拟滚动**: 大列表渲染优化
- **防抖节流**: 限制高频事件触发
- **Web Worker**: 耗时计算移至后台线程
- **CSS 优化**: 避免重排重绘

## 缓存策略
- Service Worker: 离线可用
- LocalStorage: 缓存用户数据
- HTTP 缓存: 合理设置 Cache-Control

## 监控
- Lighthouse: 性能评分
- Web Vitals: 核心指标监控`,
      summary: 'Web 前端性能优化的完整清单，涵盖加载、渲染、缓存和性能监控等关键领域。',
      source: 'manual'
    }
  ];

  const noteTagInsert = database.prepare('INSERT INTO note_tags (note_id, tag_id) VALUES (?, ?)');
  const noteLinkInsert = database.prepare('INSERT INTO note_links (source_id, target_id, relationship) VALUES (?, ?, ?)');

  notes.forEach((note, index) => {
    noteInsert.run(note.id, note.title, note.content, note.summary, note.source, now, now);

    // Assign tags to notes
    switch(index) {
      case 0: // React Hooks
        noteTagInsert.run(note.id, 1); // JavaScript
        noteTagInsert.run(note.id, 8); // React
        noteTagInsert.run(note.id, 4); // Web开发
        break;
      case 1: // Python 数据分析
        noteTagInsert.run(note.id, 2); // Python
        noteTagInsert.run(note.id, 7); // 机器学习
        break;
      case 2: // AI 大语言模型
        noteTagInsert.run(note.id, 3); // AI
        noteTagInsert.run(note.id, 7); // 机器学习
        break;
      case 3: // 微服务架构
        noteTagInsert.run(note.id, 6); // 架构
        noteTagInsert.run(note.id, 5); // 数据库
        break;
      case 4: // SQLite 优化
        noteTagInsert.run(note.id, 5); // 数据库
        break;
      case 5: // Web 前端性能
        noteTagInsert.run(note.id, 1); // JavaScript
        noteTagInsert.run(note.id, 4); // Web开发
        break;
    }
  });

  // Create some links between notes
  noteLinkInsert.run(notes[0].id, notes[5].id, 'related'); // React Hooks -> Web 前端性能
  noteLinkInsert.run(notes[1].id, notes[2].id, 'prerequisite'); // Python 数据分析 -> AI 大语言模型
  noteLinkInsert.run(notes[3].id, notes[4].id, 'uses'); // 微服务架构 -> SQLite 优化
  noteLinkInsert.run(notes[2].id, notes[0].id, 'related'); // AI 大语言模型 -> React Hooks

  console.log('Database seeded successfully!');
}

module.exports = {
  getDb,
  initializeDb
};
