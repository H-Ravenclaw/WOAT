# React 性能优化笔记：useMemo、useCallback 与 useRef

## 📚 目录
- [基础概念](#基础概念)
- [useMemo 详解](#usememo-详解)
- [useCallback 详解](#usecallback-详解)
- [useRef 与性能优化](#useref-与性能优化)
- [三者的组合使用](#三者的组合使用)
- [实际项目应用](#实际项目应用)
- [常见错误与解决方案](#常见错误与解决方案)
- [最佳实践总结](#最佳实践总结)

---

## 基础概念

### React 重新渲染机制
```typescript
// 每次组件重新渲染时，所有变量都会重新创建
const MyComponent = () => {
  const obj = { name: 'test' }        // 👈 每次渲染都是新对象
  const fn = () => console.log('hi')  // 👈 每次渲染都是新函数
  
  return <ChildComponent data={obj} onClick={fn} />
}
```

### 引用相等性问题
```typescript
// 即使内容相同，但引用不同
{} === {} // false
() => {} === () => {} // false

// React 使用 Object.is() 来比较依赖项
Object.is({}, {}) // false
Object.is(() => {}, () => {}) // false
```

---

## useMemo 详解

### 基本语法
```typescript
const memoizedValue = useMemo(
  () => expensiveComputation(a, b),  // 计算函数
  [a, b]                             // 依赖数组
)
```

### 使用场景

#### 1. 避免昂贵的计算
```typescript
const ExpensiveComponent = ({ items, filter }) => {
  // ❌ 错误：每次渲染都重新计算
  const filteredItems = items.filter(item => 
    item.name.includes(filter)
  )
  
  // ✅ 正确：只有当依赖项变化时才重新计算
  const filteredItems = useMemo(() => 
    items.filter(item => item.name.includes(filter)),
    [items, filter]
  )
  
  return <List items={filteredItems} />
}
```

#### 2. 稳定对象引用
```typescript
const UserProfile = ({ userId }) => {
  // ❌ 错误：每次渲染都创建新对象，导致子组件重新渲染
  const userConfig = {
    id: userId,
    theme: 'dark',
    permissions: ['read', 'write']
  }
  
  // ✅ 正确：对象引用稳定
  const userConfig = useMemo(() => ({
    id: userId,
    theme: 'dark',
    permissions: ['read', 'write']
  }), [userId])
  
  return <UserSettings config={userConfig} />
}
```

#### 3. 复杂数据转换
```typescript
const ChartComponent = ({ rawData }) => {
  // ✅ 缓存复杂的数据转换结果
  const chartData = useMemo(() => {
    return rawData.map(item => ({
      x: new Date(item.timestamp),
      y: item.value,
      label: formatLabel(item.name)
    })).sort((a, b) => a.x - b.x)
  }, [rawData])
  
  return <Chart data={chartData} />
}
```

### useMemo 的陷阱

#### 过度使用
```typescript
// ❌ 不必要的 useMemo
const SimpleComponent = ({ name }) => {
  const greeting = useMemo(() => `Hello, ${name}`, [name])  // 👈 简单字符串拼接不需要
  return <div>{greeting}</div>
}

// ✅ 直接计算即可
const SimpleComponent = ({ name }) => {
  const greeting = `Hello, ${name}`
  return <div>{greeting}</div>
}
```

---

## useCallback 详解

### 基本语法
```typescript
const memoizedCallback = useCallback(
  () => {
    doSomething(a, b)
  },
  [a, b]  // 依赖数组
)
```

### 使用场景

#### 1. 避免子组件重新渲染
```typescript
const ParentComponent = ({ items }) => {
  const [selectedId, setSelectedId] = useState(null)
  
  // ❌ 错误：每次渲染都创建新函数，导致子组件重新渲染
  const handleSelect = (id) => {
    setSelectedId(id)
  }
  
  // ✅ 正确：函数引用稳定
  const handleSelect = useCallback((id) => {
    setSelectedId(id)
  }, [])  // 空依赖数组，因为不依赖外部变量
  
  return (
    <div>
      {items.map(item => (
        <ExpensiveChild 
          key={item.id}
          item={item}
          onSelect={handleSelect}  // 👈 引用稳定，避免重新渲染
        />
      ))}
    </div>
  )
}
```

#### 2. 配合其他 Hook 使用
```typescript
const SearchComponent = ({ onSearch }) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  
  // ✅ useCallback 稳定函数引用，避免 useEffect 重复执行
  const searchHandler = useCallback(async () => {
    if (query.trim()) {
      const data = await searchAPI(query)
      setResults(data)
    }
  }, [query])
  
  useEffect(() => {
    const timer = setTimeout(searchHandler, 500)  // 防抖搜索
    return () => clearTimeout(timer)
  }, [searchHandler])  // 👈 依赖稳定的函数
  
  return (
    <input 
      value={query}
      onChange={(e) => setQuery(e.target.value)}
    />
  )
}
```

#### 3. 事件处理器优化
```typescript
const TodoList = ({ todos, onToggle, onDelete }) => {
  return (
    <div>
      {todos.map(todo => {
        // ❌ 错误：每次都创建新函数
        const handleToggle = () => onToggle(todo.id)
        const handleDelete = () => onDelete(todo.id)
        
        return (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        )
      })}
    </div>
  )
}

// ✅ 正确：使用 useCallback 或者更好的方案
const TodoList = ({ todos, onToggle, onDelete }) => {
  const handleToggle = useCallback((id) => onToggle(id), [onToggle])
  const handleDelete = useCallback((id) => onDelete(id), [onDelete])
  
  return (
    <div>
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={() => handleToggle(todo.id)}
          onDelete={() => handleDelete(todo.id)}
        />
      ))}
    </div>
  )
}
```

---

## useRef 与性能优化

### 基本概念
```typescript
// useRef 返回一个可变的 ref 对象，其 .current 属性被初始化为传入的参数
const ref = useRef(initialValue)
```

### 与 useMemo/useCallback 的区别
```typescript
const MyComponent = ({ data }) => {
  // useMemo: 依赖项变化时重新计算
  const memoValue = useMemo(() => computeValue(data), [data])
  
  // useCallback: 依赖项变化时重新创建函数
  const memoCallback = useCallback(() => handleData(data), [data])
  
  // useRef: 不管依赖项如何变化，总是返回最新值，但不触发重新渲染
  const ref = useRef()
  ref.current = data  // 👈 总是最新的 data，但不会导致组件重新渲染
}
```

### useRef 的性能优化应用

#### 1. 避免 useCallback 的依赖地狱
```typescript
const ChatComponent = ({ userId, chatId, onMessage }) => {
  const [messages, setMessages] = useState([])
  
  // ❌ 问题：依赖项过多，难以管理
  const sendMessage = useCallback((text) => {
    const message = {
      id: Date.now(),
      text,
      userId,
      chatId,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, message])
    onMessage(message)
  }, [userId, chatId, onMessage])  // 👈 依赖项太多
  
  // ✅ 解决方案：使用 ref 稳定引用
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage
  
  const sendMessage = useCallback((text) => {
    const message = {
      id: Date.now(),
      text,
      userId,
      chatId,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, message])
    onMessageRef.current(message)  // 👈 总是最新的 onMessage
  }, [userId, chatId])  // 👈 依赖项减少
}
```

#### 2. 稳定复杂对象引用
```typescript
const useStableConfig = (config) => {
  const configRef = useRef(config)
  configRef.current = config
  
  // 返回稳定的引用，但内容始终是最新的
  return useMemo(() => ({
    get current() {
      return configRef.current
    }
  }), [])
}

// 使用示例
const MyComponent = ({ complexConfig }) => {
  const stableConfig = useStableConfig(complexConfig)
  
  const expensiveOperation = useMemo(() => {
    return processConfig(stableConfig.current)
  }, [stableConfig])  // 👈 stableConfig 引用稳定，不会导致重复计算
}
```

---

## 三者的组合使用

### 实际案例：自定义 CRUD Hook

```typescript
interface UseCrudOptions<T> {
  endpoint: string
  defaultParams?: Record<string, any>
  buildParams?: (params: any) => any
}

export function useCrud<T>(options: UseCrudOptions<T>) {
  const { endpoint, defaultParams, buildParams } = options
  
  // 1. 使用 useRef 稳定函数和对象引用，避免无限循环
  const defaultParamsRef = useRef(defaultParams)
  defaultParamsRef.current = defaultParams
  
  const buildParamsRef = useRef(buildParams)
  buildParamsRef.current = buildParams
  
  // 2. 使用 useMemo 缓存 API 服务对象
  const apiService = useMemo(() => ({
    async list(params: any) {
      return await apiClient.get(`${endpoint}/view`, { params })
    },
    async create(data: any) {
      return await apiClient.post(`${endpoint}/add`, data)
    },
    async update(id: string, data: any) {
      return await apiClient.post(`${endpoint}/edit`, { ...data, id })
    },
    async delete(id: string) {
      return await apiClient.post(`${endpoint}/del`, { id })
    }
  }), [endpoint])
  
  // 3. 使用 useCallback 优化核心函数
  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      
      let params = {
        current,
        size,
        ...defaultParamsRef.current,  // 👈 ref 稳定引用
        ...searchParams
      }
      
      if (buildParamsRef.current) {
        params = buildParamsRef.current(params)  // 👈 ref 稳定引用
      }
      
      const response = await apiService.list(params)
      
      if (response.code === 200) {
        setData(response.data?.records || [])
        setTotal(response.data?.total || 0)
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    } finally {
      setLoading(false)
    }
  }, [current, size, searchParams, apiService])  // 👈 依赖项稳定
  
  const create = useCallback(async (data: any) => {
    try {
      setLoading(true)
      const response = await apiService.create(data)
      if (response.success) {
        message.success('创建成功')
        await loadData()  // 刷新列表
      }
    } catch (error) {
      message.error('创建失败')
    } finally {
      setLoading(false)
    }
  }, [apiService, loadData])
  
  return {
    data,
    loading,
    loadData,
    create,
    // ... 其他方法
  }
}
```

### 高级模式：稳定引用工厂

```typescript
// 通用的稳定引用 Hook
export function useStableCallback<T extends (...args: any[]) => any>(callback: T): T {
  const callbackRef = useRef(callback)
  callbackRef.current = callback
  
  return useCallback((...args: any[]) => {
    return callbackRef.current(...args)
  }, []) as T
}

// 使用示例
const MyComponent = ({ onSave, onCancel, data }) => {
  // ✅ 函数引用永远稳定，但内容总是最新
  const stableOnSave = useStableCallback(onSave)
  const stableOnCancel = useStableCallback(onCancel)
  
  const handleSubmit = useCallback(async (formData) => {
    await stableOnSave({ ...data, ...formData })
  }, [data, stableOnSave])  // 👈 stableOnSave 引用稳定
  
  return (
    <Form onSubmit={handleSubmit} onCancel={stableOnCancel} />
  )
}
```

---

## 实际项目应用

### 1. 表格组件优化
```typescript
const DataTable = ({ columns, data, onRowClick }) => {
  // ✅ 稳定的列配置
  const memoColumns = useMemo(() => 
    columns.map(col => ({
      ...col,
      render: col.render || ((text) => text)
    })),
    [columns]
  )
  
  // ✅ 稳定的行点击处理
  const handleRowClick = useCallback((record, index) => {
    onRowClick?.(record, index)
  }, [onRowClick])
  
  return (
    <Table
      columns={memoColumns}
      dataSource={data}
      onRowClick={handleRowClick}
    />
  )
}
```

### 2. 搜索组件优化
```typescript
const SearchBox = ({ onSearch, placeholder }) => {
  const [query, setQuery] = useState('')
  
  // ✅ 防抖搜索
  const debouncedSearch = useMemo(() => 
    debounce((value) => onSearch(value), 300),
    [onSearch]
  )
  
  const handleChange = useCallback((e) => {
    const value = e.target.value
    setQuery(value)
    debouncedSearch(value)
  }, [debouncedSearch])
  
  return (
    <input
      value={query}
      placeholder={placeholder}
      onChange={handleChange}
    />
  )
}
```

### 3. 复杂表单优化
```typescript
const UserForm = ({ user, onSubmit, onCancel }) => {
  const [form] = Form.useForm()
  
  // ✅ 稳定的初始值
  const initialValues = useMemo(() => ({
    username: user?.username || '',
    email: user?.email || '',
    role: user?.role || 'user',
    permissions: user?.permissions || []
  }), [user])
  
  // ✅ 稳定的提交处理
  const handleSubmit = useCallback(async (values) => {
    try {
      await onSubmit({ ...user, ...values })
      message.success('保存成功')
    } catch (error) {
      message.error('保存失败')
    }
  }, [user, onSubmit])
  
  // ✅ 稳定的字段配置
  const fieldConfigs = useMemo(() => [
    {
      name: 'username',
      label: '用户名',
      rules: [{ required: true, message: '请输入用户名' }]
    },
    {
      name: 'email', 
      label: '邮箱',
      rules: [{ type: 'email', message: '请输入有效邮箱' }]
    }
    // ... 更多字段
  ], [])
  
  return (
    <Form
      form={form}
      initialValues={initialValues}
      onFinish={handleSubmit}
    >
      {fieldConfigs.map(config => (
        <Form.Item key={config.name} {...config}>
          <Input />
        </Form.Item>
      ))}
      <Button htmlType="submit">保存</Button>
      <Button onClick={onCancel}>取消</Button>
    </Form>
  )
}
```

---

## 常见错误与解决方案

### 1. 过度优化
```typescript
// ❌ 错误：对简单操作使用 useMemo
const BadComponent = ({ name }) => {
  const uppercaseName = useMemo(() => name.toUpperCase(), [name])  // 👈 不需要
  return <div>{uppercaseName}</div>
}

// ✅ 正确：直接计算
const GoodComponent = ({ name }) => {
  const uppercaseName = name.toUpperCase()
  return <div>{uppercaseName}</div>
}
```

### 2. 依赖项遗漏
```typescript
// ❌ 错误：遗漏依赖项
const BadComponent = ({ userId, type }) => {
  const fetchData = useCallback(() => {
    return api.getData(userId, type)  // 👈 使用了 userId 和 type
  }, [userId])  // 👈 遗漏了 type
  
  return <DataFetcher onFetch={fetchData} />
}

// ✅ 正确：包含所有依赖项
const GoodComponent = ({ userId, type }) => {
  const fetchData = useCallback(() => {
    return api.getData(userId, type)
  }, [userId, type])  // 👈 包含所有依赖项
  
  return <DataFetcher onFetch={fetchData} />
}
```

### 3. 依赖项过多
```typescript
// ❌ 问题：依赖项过多，难以管理
const BadComponent = ({ a, b, c, d, onUpdate }) => {
  const handleUpdate = useCallback(() => {
    onUpdate({ a, b, c, d, timestamp: Date.now() })
  }, [a, b, c, d, onUpdate])  // 👈 依赖项太多
  
  return <button onClick={handleUpdate}>Update</button>
}

// ✅ 解决方案：使用 useRef
const GoodComponent = ({ a, b, c, d, onUpdate }) => {
  const dataRef = useRef({ a, b, c, d })
  dataRef.current = { a, b, c, d }
  
  const onUpdateRef = useRef(onUpdate)
  onUpdateRef.current = onUpdate
  
  const handleUpdate = useCallback(() => {
    onUpdateRef.current({ 
      ...dataRef.current, 
      timestamp: Date.now() 
    })
  }, [])  // 👈 无依赖项
  
  return <button onClick={handleUpdate}>Update</button>
}
```

### 4. 错误的对象比较
```typescript
// ❌ 错误：每次都创建新对象
const BadComponent = ({ user }) => {
  const userInfo = useMemo(() => ({
    name: user.name,
    role: user.role,
    avatar: user.avatar || '/default-avatar.png'  // 👈 每次都可能不同
  }), [user.name, user.role])  // 👈 遗漏了 avatar 的依赖
  
  return <UserCard info={userInfo} />
}

// ✅ 正确：正确的依赖项
const GoodComponent = ({ user }) => {
  const userInfo = useMemo(() => ({
    name: user.name,
    role: user.role,
    avatar: user.avatar || '/default-avatar.png'
  }), [user.name, user.role, user.avatar])  // 👈 包含所有相关字段
  
  return <UserCard info={userInfo} />
}
```

---

## 最佳实践总结

### 🎯 使用原则

1. **测量优先**：先测量性能问题，再决定是否优化
2. **简单优先**：能用简单方法解决的，不要过度优化
3. **防御编程**：在库/框架代码中使用 ref 提高健壮性
4. **团队一致**：制定团队的优化标准和规范

### 📝 使用检查清单

#### useMemo 使用场景：
- [ ] 昂贵的计算操作
- [ ] 复杂的数据转换
- [ ] 需要稳定引用的对象
- [ ] 子组件依赖的复杂属性

#### useCallback 使用场景：
- [ ] 传递给子组件的事件处理器
- [ ] 作为其他 Hook 的依赖项
- [ ] 防抖/节流函数
- [ ] 异步操作函数

#### useRef 使用场景：
- [ ] 避免 useCallback 的依赖地狱
- [ ] 库/组件的内部实现
- [ ] 需要稳定引用但内容要最新
- [ ] DOM 元素引用

### ⚡ 性能优化等级

**Level 1 - 基础优化**
```typescript
// 简单的 memo 化
const memoValue = useMemo(() => expensiveCalc(data), [data])
const memoCallback = useCallback(() => handler(data), [data])
```

**Level 2 - 中级优化**
```typescript
// 组合使用，避免不必要的重新渲染
const config = useMemo(() => ({ theme, locale }), [theme, locale])
const handleClick = useCallback(() => onClick(config), [onClick, config])
```

**Level 3 - 高级优化**
```typescript
// 使用 ref 避免依赖地狱，提供稳定的 API
const onClickRef = useRef(onClick)
onClickRef.current = onClick

const stableHandler = useCallback(() => {
  onClickRef.current(getLatestData())
}, [])
```

### 🔧 调试工具

```typescript
// 开发环境下的性能调试
const useDebugValue = (value, label) => {
  if (process.env.NODE_ENV === 'development') {
    const renderCount = useRef(0)
    renderCount.current++
    console.log(`${label} 渲染次数:`, renderCount.current, value)
  }
}

// 使用示例
const MyComponent = ({ data }) => {
  const memoData = useMemo(() => processData(data), [data])
  useDebugValue(memoData, 'MemoData')
  
  return <div>{/* ... */}</div>
}
```

---

## 🎉 总结

优化的核心思想：
1. **稳定引用** - 避免不必要的重新渲染
2. **缓存结果** - 避免重复的昂贵计算
3. **防御编程** - 让代码更健壮和易用
4. **适度优化** - 不要为了优化而优化

💡 记住：**过早的优化是万恶之源，但合适的优化是性能之本**。
