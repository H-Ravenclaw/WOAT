import { AMap, EnvConfig, Http } from "./Config";

export default new EnvConfig({
  amap: new AMap({
    city: '全国',
    center: [117.964498, 24.510099],
    key: '08d611ab9267262e3dabcc18897cc80d',
    security: '34dc2035e2dd6f3980f98179919224a5'
  }),

  hostAddress: "http://192.168.0.88/",
  // hostAddress: "https://cmiots.cn/",

  http: new Http({
    // httpUrl: "http://127.0.0.1:8168/api",
    // websocketUrl: "ws://127.0.0.1:8168",
    // httpUrl: "http://192.168.0.88/api",
    // websocketUrl: 'ws://192.168.0.88',
    // httpUrl: "http://115.239.219.245:8168/api",
    // websocketUrl: 'ws://115.239.219.245:8168',
    httpUrl: "/api",
    websocketUrl: 'ws://192.168.0.88',
    // websocketUrl: 'wss://cmiots.cn',
    // httpUrl: "http://192.168.0.88:9023/api",
    // websocketUrl: 'ws://192.168.0.88:9023',
    // httpUrl: "http://115.239.219.245:9024/api",
    // websocketUrl: 'ws://115.239.219.245:9024',
    // httpUrl: "http://192.168.10.64/api",
    // websocketUrl: 'ws://192.168.10.64',
  }),

  rtvs: {
    port: 17000,
    type: 'rtvs',
    host: 'iot.iteaj.com'
  }
});