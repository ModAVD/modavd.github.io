type Text = { zh: string; en: string }

export type Platform = {
  os: 'Windows' | 'Linux' | 'macOS'
  arch: 'x64' | 'arm64'
  guide: string
  note: Text
  bundle?: { suffix: string }
}

export const platforms: Platform[] = [
  {
    os: 'Windows', arch: 'x64', guide: '/guide/#quick-start',
    note: {
      zh: '适用于搭载 Intel 或 AMD 处理器的 Windows 10 / 11 电脑。解压到路径只含英文字母和数字的文件夹，打开 ModAVD.exe。',
      en: 'For Windows 10 or 11 on Intel or AMD. Extract to a folder with only English letters and digits in its path, then open ModAVD.exe.',
    },
    bundle: { suffix: '-win-x64.zip' },
  },
  {
    os: 'macOS', arch: 'arm64', guide: '/develop/platforms#macos',
    note: {
      zh: 'macOS 暂无整包。使用 Apple 芯片的 Mac 可以查看适配进度和测试说明。',
      en: 'There is no macOS package yet. See the development status and testing notes for Apple silicon.',
    },
  },
  {
    os: 'Linux', arch: 'x64', guide: '/develop/platforms#linux',
    note: {
      zh: 'Linux 版仍在测试。解压后按 README.md 准备引擎和系统镜像，再运行 ./modavd-gui。',
      en: 'Linux support is experimental. Extract the archive, follow README.en.md to set up the engine and system image, then run ./modavd-gui.',
    },
    bundle: { suffix: '-linux-x64.tar.gz' },
  },
]
