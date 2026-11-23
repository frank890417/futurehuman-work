// R1 四個方向的色票（唯一來源）。build.mjs 讀這份：寫出 tokens-r1-<id>.json、跑 tokens-audit、把色票嵌進預覽頁。
// 角色照 muse-identity §4.5：surface×2、ink×3、rule×2、brand、signal、曝露序列（minimal→high 四階）＋無資料、節點種類。
// ramp-text 是每一階上面要放字時用的字色（現況寫死 #fff，深色模式四階有三階不到 4.5:1）。

export const DIRS = {
  A: {
    name: '血緣',
    dark: {
      surface: '#0e1312', 'surface-2': '#151c1a',
      'ink-1': '#e3ebe7', 'ink-2': '#a5b4ad', 'ink-3': '#84948d',
      rule: '#26302d', 'rule-2': '#3b4844',
      brand: '#5cc8a6', signal: '#f0b64a',
      ramp: ['#4b5b76', '#6a82a8', '#8ea6d2', '#bccdf2'], 'ramp-text': ['#e3ebe7', '#0e1312', '#0e1312', '#0e1312'],
      nodata: '#2a3330',
    },
    light: {
      surface: '#eff3f1', 'surface-2': '#ffffff',
      'ink-1': '#13201d', 'ink-2': '#47574f', 'ink-3': '#5f6e68',
      rule: '#d2dbd7', 'rule-2': '#aebbb6',
      brand: '#0d7258', signal: '#a86400',
      ramp: ['#9aabcc', '#7389b8', '#50689c', '#2c416f'], 'ramp-text': ['#13201d', '#13201d', '#ffffff', '#ffffff'],
      nodata: '#dde3e0',
    },
  },
  B: {
    name: '五線',
    dark: {
      surface: '#111213', 'surface-2': '#18191b',
      'ink-1': '#ececea', 'ink-2': '#acadaa', 'ink-3': '#8a8b8d',
      rule: '#2a2b2e', 'rule-2': '#45474b',
      brand: '#ececea', signal: '#ececea',
      ramp: ['#33478a', '#4561bd', '#6f8cec', '#aabeff'], 'ramp-text': ['#ececea', '#ffffff', '#111213', '#111213'],
      nodata: '#26272a',
    },
    light: {
      surface: '#f5f5f3', 'surface-2': '#ffffff',
      'ink-1': '#111213', 'ink-2': '#4b4c4f', 'ink-3': '#646569',
      rule: '#dcdcd8', 'rule-2': '#b4b4b0',
      brand: '#111213', signal: '#111213',
      ramp: ['#97aae6', '#6f87d9', '#4561bd', '#1f3586'], 'ramp-text': ['#111213', '#111213', '#ffffff', '#ffffff'],
      nodata: '#e4e4e1',
    },
  },
  C: {
    name: '干擾',
    dark: {
      surface: '#0c0c0d', 'surface-2': '#141415',
      'ink-1': '#f1f1ef', 'ink-2': '#a9a9a6', 'ink-3': '#878785',
      rule: '#252526', 'rule-2': '#3d3d3f',
      brand: '#f1f1ef', signal: '#ff2438',
      ramp: ['#4a4947', '#6a6865', '#94918d', '#c9c5c0'], 'ramp-text': ['#f1f1ef', '#f1f1ef', '#0c0c0d', '#0c0c0d'],
      nodata: '#1c1c1d',
    },
    light: {
      surface: '#f3f3f1', 'surface-2': '#ffffff',
      'ink-1': '#0c0c0d', 'ink-2': '#4a4a48', 'ink-3': '#636361',
      rule: '#dadad7', 'rule-2': '#b2b2ae',
      brand: '#0c0c0d', signal: '#e81030',
      ramp: ['#aeaaa5', '#8a8682', '#65615d', '#3a3734'], 'ramp-text': ['#0c0c0d', '#0c0c0d', '#ffffff', '#ffffff'],
      nodata: '#e6e6e3',
    },
  },
  D: {
    name: '工作單',
    dark: {
      surface: '#12151b', 'surface-2': '#1a1e26',
      'ink-1': '#e8ebf1', 'ink-2': '#a9b0bd', 'ink-3': '#8a92a1',
      rule: '#2a303b', 'rule-2': '#434b59',
      brand: '#f2dd48', signal: '#ff2438',
      ramp: ['#464d74', '#5f689c', '#838dc8', '#b9c1f2'], 'ramp-text': ['#e8ebf1', '#ffffff', '#12151b', '#12151b'],
      nodata: '#22262f',
    },
    light: {
      surface: '#e6ebf0', 'surface-2': '#f4f6f9',
      'ink-1': '#18202e', 'ink-2': '#465063', 'ink-3': '#5a6476',
      rule: '#c9d1db', 'rule-2': '#a5afbd',
      brand: '#f2dd48', signal: '#e81030',
      ramp: ['#9aa2d2', '#646db0', '#454f96', '#262e6c'], 'ramp-text': ['#18202e', '#ffffff', '#ffffff', '#ffffff'],
      nodata: '#d6dce4',
    },
  },
}

// 文字配對：brand 在 B、C 是墨色本身，A 是連結與標準字，D 是螢光筆底（上面放 ink-1，不拿來當字色）
export const PAIRS = {
  A: [['brand', 'surface'], ['brand', 'surface-2'], ['signal', 'surface', 'large']],
  B: [],
  C: [['signal', 'surface', 'large']],
  D: [['ink-on-brand', 'brand'], ['signal', 'surface', 'large']],
}
