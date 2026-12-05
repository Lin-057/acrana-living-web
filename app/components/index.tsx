import urllib.request
from pathlib import Path
from google.colab import files

url = (
    "https://raw.githubusercontent.com/"
    "langgenius/webapp-conversation/main/"
    "app/components/index.tsx"
)

code = urllib.request.urlopen(url).read().decode("utf-8")

replacements = [
    (
        "import { API_KEY, APP_ID, APP_INFO, isShowPrompt, promptTemplate } from '@/config'",
        "import { APP_ID, APP_INFO, isShowPrompt, promptTemplate } from '@/config'"
    ),
    (
        "const hasSetAppConfig = APP_ID && API_KEY",
        "const hasSetAppConfig = Boolean(APP_ID)"
    ),
    (
        "if (APP_INFO?.title) { document.title = `${APP_INFO.title} - Powered by Dify` }",
        "document.title = 'Acrana Living'"
    ),
    (
        "const [conversationData, appParams] = await Promise.all([fetchConversations(), fetchAppParams()])",
        "const appParams = await fetchAppParams()\n"
        "        const conversationData = await fetchConversations()"
    ),
    (
        "Please set APP_ID and API_KEY in config/index.tsx",
        "Please configure NEXT_PUBLIC_APP_ID in Vercel"
    ),
    (
        "<div className='bg-gray-100'>",
        "<div className='min-h-screen bg-[#F3F6EF]'>"
    ),
    (
        '<div className="flex rounded-t-2xl bg-white overflow-hidden">',
        '<div className="flex rounded-t-2xl bg-[#F8FAF5] overflow-hidden">'
    )
]

for old, new in replacements:
    if old not in code:
        raise ValueError(
            "未找到预期代码，原始模板可能已经更新：\n" + old
        )
    code = code.replace(old, new, 1)

assert "export default React.memo(Main)" in code
assert "API_KEY" not in code

path = Path("index.tsx")
path.write_text(code, encoding="utf-8")

print("完整代码生成成功")
print("文件名称：", path.name)
print("代码行数：", len(code.splitlines()))

files.download(str(path))
