import { defineConfig } from "vitepress";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: "zh-CN",
  srcExclude: ["README.md", "example/**", "scripts/**"],
  title: "MaoTu 文档",
  titleTemplate: "maotu-web组态引擎库",
  description: "Vue 3 工业组态引擎的编辑、数据接入、行业示例与文档问答",
  markdown: {
    theme: {
      light: "vitesse-light",
      dark: "vitesse-dark",
    },
  },
  themeConfig: {
    logo: "/favicon.svg",
    search: {
      provider: "local",
      options: {
        translations: {
          button: { buttonText: "搜索文档", buttonAriaLabel: "搜索文档" },
          modal: {
            displayDetails: "显示摘要",
            resetButtonTitle: "清空搜索",
            backButtonTitle: "关闭搜索",
            noResultsText: "没有找到相关文档",
            footer: {
              selectText: "打开",
              navigateText: "选择",
              closeText: "关闭",
            },
          },
        },
      },
    },
    nav: nav(),
    sidebar: {
      "/guide/": sidebarGuide(),
    },
    footer: {
      copyright: "Copyright © 2023-present 咬轮猫",
    },

    outline: [0, 3],
    outlineTitle: "内容",
    socialLinks: [
      { icon: "github", link: "https://github.com/yaolunmao/maotu-webtopo" },
    ],
    docFooter: {
      prev: "上一篇",
      next: "下一篇",
    },
  },
  head: [
    ["meta", { name: "theme-color", content: "#ffffff" }],
    ["link", { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }],
    ["meta", { name: "author", content: "yaolunmao" }],
  ],
  lastUpdated: false,
});
function nav() {
  return [
    { text: "使用指南", link: "/guide/current/handbook" },
    { text: "行业示例", link: "/guide/current/industry" },
    { text: "文档问答", link: "/assistant" },
    {
      text: "在线预览",
      items: [
        {
          text: "maotu开源版",
          link: "https://github.com/yaolunmao/maotu-webtopo",
        },
        { text: "mt-edit", link: "http://mt-edit.yaolm.top/" },
      ],
    },
    {
      text: "集成示例源码",
      items: [
        {
          text: "vue3",
          link: "https://github.com/yaolunmao/maotu-docs/tree/main/example/vue3",
        },
        {
          text: "集成至若依",
          link: "https://github.com/yaolunmao/maotu-ry.git",
        },
      ],
    },
    {
      text: "平台版",
      link: "https://mt-platform.yaolm.top",
    },
    {
      text: "商务合作",
      link: "/cooperation",
      activeMatch: "/cooperation/",
    },
    {
      text: "问题反馈",
      link: "https://github.com/yaolunmao/maotu-docs/issues",
    },
  ];
}
function sidebarGuide() {
  return [
    {
      text: "快速上手",
      items: [
        { text: "动手试压力表", link: "/#try-pressure" },
        { text: "操作手册", link: "/guide/current/handbook" },
        { text: "接入 Vue 项目", link: "/guide/get-started-quickly/install" },
      ],
    },

    {
      text: "导入图形库",
      collapsed: false,
      items: [
        {
          text: "声明式 SVG · 动态设备",
          link: "/guide/base/import-custom-svg",
        },
        { text: "普通 SVG · 矢量符号", link: "/guide/base/import-svg" },
        { text: "Vue 组件", link: "/guide/base/import-vue" },
        { text: "图片与状态切换", link: "/guide/base/import-img" },
        { text: "上传本地文件", link: "/guide/base/import-file" },
      ],
    },
    {
      text: "图元配置",
      collapsed: true,
      items: [
        { text: "注册字段与属性", link: "/guide/base/import-details" },
        { text: "默认事件", link: "/guide/base/import-details-events" },
        { text: "设备锚点", link: "/guide/base/import-details-ports" },
      ],
    },
    {
      text: "编辑器与运行时",
      items: [
        { text: "画布与操作", link: "/guide/current/editor" },
        { text: "图元、图表与装饰", link: "/guide/current/library" },
        { text: "管道、设备操控与调试", link: "/guide/current/runtime" },
        { text: "实时数据接入", link: "/guide/current/data" },
        { text: "画面格式与脚本执行", link: "/guide/current/integration" },
      ],
    },
    {
      text: "AI 与行业示例",
      items: [
        { text: "编辑器 AI 助手", link: "/guide/current/ai" },
        { text: "行业大屏与模板", link: "/guide/current/industry" },
      ],
    },
    {
      text: "模型适配器开发参考",
      collapsed: true,
      items: [
        { text: "SVG 生成规范", link: "/guide/current/svg-skill" },
        { text: "草图生成规范", link: "/guide/current/scene-skill" },
      ],
    },
    {
      text: "功能",
      items: [
        {
          text: "基本操作",
          link: "/guide/function/base",
        },
        { text: "快捷键", link: "/guide/function/shortcut-key" },
      ],
    },
    {
      text: "画面事件",
      collapsed: true,
      items: [
        {
          text: "全局事件",
          link: "/guide/definition/global-events",
        },
      ],
    },
    {
      text: "事件流程",
      collapsed: true,
      items: [
        {
          text: "事件流程说明",
          link: "/guide/event-flow/describe",
        },
        {
          text: "获取图元属性节点",
          link: "/guide/event-flow/get-pel",
        },
        {
          text: "设置图元属性节点",
          link: "/guide/event-flow/set-pel",
        },
        {
          text: "条件节点",
          link: "/guide/event-flow/condition",
        },
        {
          text: "http节点",
          link: "/guide/event-flow/http",
        },
        {
          text: "流程使用示例",
          link: "/guide/event-flow/example",
        },
      ],
    },
    {
      text: "组件属性与事件",
      items: [
        {
          text: "mt-edit",
          link: "/guide/attr-event/mt-edit",
        },
        { text: "mt-preview", link: "/guide/attr-event/mt-preview" },
      ],
    },
    {
      text: "与业务系统联动",
      collapsed: true,
      items: [
        {
          text: "加载已有数据",
          link: "/guide/advanced/load-data",
        },
        {
          text: "设备绑定",
          link: "/guide/advanced/device-bind",
        },
        { text: "外部控制图形属性", link: "/guide/advanced/outter-control" },
        { text: "回调外部项目函数", link: "/guide/advanced/outter-callback" },
        { text: "引用echarts", link: "/guide/advanced/echarts" },
      ],
    },
    {
      text: "连线与缩略图",
      collapsed: true,
      items: [
        { text: "生成缩略图", link: "/guide/expansion/gen-thumb" },
        { text: "连线编辑模式", link: "/guide/expansion/draw-line" },
        {
          text: "使用缩略图进行二次编辑",
          link: "/guide/expansion/thumb-second-edit",
        },
      ],
    },
  ];
}
