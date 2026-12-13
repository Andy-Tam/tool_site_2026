import type { footerEn } from "./footer.en";

export const footerZhHans = {
  "about.subtitle": "欢迎来到 {site}，一个免费、免注册的在线工具网站。",
  "about.heading1": "关于本站",
  "about.body1": "{site}提供日常用得上的小工具：合并、拆分、压缩、旋转 PDF，图片与 PDF 互转，提取文字，添加页码和水印，还有字数统计和单位换算。无需安装软件，打开网页即可使用。",
  "about.heading2": "文件不会上传",
  "about.body2": "所有工具都在你的浏览器中运行，文件不会传送到任何服务器，处理完成后即可下载。即使是公司文件、私人合同，也可以安心使用。详情可查看隐私政策。",
  "contact.subtitle": "有问题、建议，或者想添加新工具？欢迎联系。",
  "contact.body": "本站暂时未提供联系邮箱。如果你发现工具出错、有功能建议，或者想提出新工具的想法，可以到 GitHub 仓库提交 issue，我们会在那里跟进。",
  "contact.githubIssues": "GitHub Issues",
  "privacy.lastUpdated": "最后更新：2026 年 12 月 13 日",
  "privacy.files.heading": "文件处理",
  "privacy.files.body": "本站所有工具（包括 PDF 合并、拆分、压缩、转换等）都在你的浏览器中运行。你选择的文件不会上传到任何服务器，不会被存储，也不会传送给任何第三方。处理完成后，结果文件会直接从你的浏览器下载；关闭页面后，文件数据就会消失。",
  "privacy.account.heading": "账户与个人信息",
  "privacy.account.body": "本站无需注册或登录，不会收集姓名、邮箱或任何个人信息。",
  "privacy.cookies.heading": "Cookies 与追踪",
  "privacy.cookies.body": "本站不使用 cookies，也没有加入任何 analytics 或追踪工具。浏览器 localStorage 只会存储你的主题偏好（浅色／深色模式）和语言偏好，不包含任何个人信息，你可以随时在浏览器设置中清除。",
  "privacy.changes.heading": "政策变更",
  "privacy.changes.body": "如果日后本站加入需要服务器处理的功能或 analytics，会先更新本页，说明收集哪些数据及其用途，然后才会启用。",
} satisfies Record<keyof typeof footerEn, string>;
