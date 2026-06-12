# 梦想长卷

一个无需 API Key、可离线运行的梦想主题互动网页。

孩子可以输入自己的梦想，观看模拟生成过程，获得职业相关的鼓励反馈，并下载 1600 x 900 PNG 梦想长卷。

## 本地运行

```powershell
node server.mjs
```

然后访问 `http://127.0.0.1:4173/`。

## 验证

```powershell
node --test tests/dream-engine.test.mjs
```

