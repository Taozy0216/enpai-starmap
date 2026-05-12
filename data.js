// 城市坐标映射
const cityCoordinates = {
    "上海": { lat: 31.23, lng: 121.47 }, "北京": { lat: 39.90, lng: 116.41 },
    "深圳": { lat: 22.54, lng: 114.06 }, "广州": { lat: 23.13, lng: 113.26 },
    "成都": { lat: 30.57, lng: 104.07 }, "杭州": { lat: 30.27, lng: 120.16 },
    "武汉": { lat: 30.59, lng: 114.31 }, "南京": { lat: 32.06, lng: 118.80 },
    "长沙": { lat: 28.19, lng: 112.99 }
};

// 初始为空，由 data-loader.js 从服务器加载
let entrepreneurData = [];
