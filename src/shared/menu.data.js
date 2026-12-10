export const defaultTab = {
  id: 'home',
  title: '首页',
  url: './iframe/layui.html?view=home',
  closable: false,
  loaded: true
}

export const menuTree = [
  {
    id: 'workspace',
    title: '工作空间',
    icon: 'layui-icon layui-icon-console',
    children: [
      {
        id: 'home',
        title: '首页',
        icon: 'layui-icon layui-icon-home',
        url: './iframe/layui.html?view=home',
        closable: false
      },
      {
        id: 'layui-table',
        title: '表格示例',
        icon: 'layui-icon layui-icon-table',
        url: './iframe/layui.html?view=table',
        closable: true
      }
    ]
  },
  {
    id: 'components',
    title: '组件示例',
    icon: 'layui-icon layui-icon-component',
    children: [
      {
        id: 'layui-theme',
        title: '主题联动',
        icon: 'layui-icon layui-icon-theme',
        url: './iframe/layui.html?view=home',
        closable: true
      }
    ]
  }
]
