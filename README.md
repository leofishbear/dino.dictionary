# 恐龙百科

面向读者和学生的中文恐龙图鉴。当前条目是 v1.2.1，共 23 个物种，从三叠纪到白垩纪。

信息条和简介用已核过的条目稿，不改写原文，也不另补没有写进稿子的数字。地点写「分布」。食性若标为有争议，或分布说明里还有保留意见，页面上保持原样。

## 本地运行

需要 Node.js 20 或更高版本。在项目目录执行：

```bash
npm install && npm run dev
```

然后在浏览器打开 <http://localhost:3000>。

## 其他命令

- `npm run check`：核对条目条数、别名和禁用用词
- `npm run build`：先核对条目，再做生产构建
- `npm run start`：运行构建结果（需先执行 build）

## 怎么检索

首页可以用中文名、学名或别名检索，并按时代、食性、分布筛选。别名来自 `src/data/entries.json`，不另造。大小写、空格和标点不影响匹配，例如「霸王龙」、「T. rex」或「T-rex」都会找到暴龙，「迅猛龙」会找到伶盗龙。条目标题始终用条目里的中文名。

物种页网址用条目 `id`，例如 `/species/tyrannosaurus-rex`。

## 配图

图放在 `public/plates/`，文件名与 `id` 一致，例如 `public/plates/tyrannosaurus-rex.jpg`。

23 个物种都有侧视图，路径一律是 `public/plates/{id}.jpg`。换图时直接替换同名文件即可，例如以后修订小盗龙的后肢翼，替换 `microraptor-zhaoianus.jpg`，不用改代码。

## 数据

`src/data/entries.json` 是物种页的正文来源。改简介、体型、食性或分布时改这份文件，不要在页面里另写一份。
