import {EnvConfig, AMap, Http} from "./Config";

export default new EnvConfig({
    amap: new AMap({
        city: '全国',
        center: [117.964498, 24.510099],
        key: '08d611ab9267262e3dabcc18897cc80d',
        security: '34dc2035e2dd6f3980f98179919224a5'
    }),

    hostAddress: "http://localhost:5174/",
    // hostAddress: "http://cmiots.cn/cm/",
    // hostAddress: "http://192.168.0.88/",

    http: new Http({
        // httpUrl: "/api",
        // apiUrl: "http://192.168.0.88:8168", // 后端接口请求的地址
        // websocketUrl: 'ws://192.168.0.88:8168'
        // apiUrl: 'https://cmiots.cn/cm/', // 后端接口请求的地址
        // websocketUrl: 'ws://cmiots.cn/cm/'
        // apiUrl: "http://localhost:8085", // 后端接口请求的地址
        // websocketUrl: 'ws://127.0.0.1:8087'

        httpUrl: "/api",
        // 让所有 API 请求通过 Vite 代理转发到 https://cmiots.cn
        apiUrl: "/api", // 使用相对路径，通过 Vite 代理处理
        websocketUrl: 'ws://192.168.0.88/ws/iot/realtime' // WebSocket 使用实际地址
        // websocketUrl: 'wss://cmiots.cn/ws/iot/realtime' // WebSocket 使用实际地址

    }),

    rtvs: {
        port: 17000,
        type: 'rtvs',
        host: 'iot.iteaj.com'
    }
});