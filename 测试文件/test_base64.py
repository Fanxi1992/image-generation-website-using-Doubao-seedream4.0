import os
import base64
from volcenginesdkarkruntime import Ark
from volcenginesdkarkruntime.types.images.images import SequentialImageGenerationOptions
import dotenv

# 加载环境变量
dotenv.load_dotenv()

# --- 核心辅助函数：把本地图片转成 Base64 字符串 ---
def encode_image_to_base64(image_path):
    with open(image_path, "rb") as image_file:
        encoded_string = base64.b64encode(image_file.read()).decode('utf-8')
        return encoded_string

client = Ark(
    base_url="https://ark.cn-beijing.volces.com/api/v3",
    api_key=os.environ.get("ARK_API_KEY"),
)

# 1. 指定本地图片路径
local_image_path = "1.jpg" 

try:
    print(f"正在转换本地图片: {local_image_path} ...")
    raw_base64 = encode_image_to_base64(local_image_path)
    
    # 2. 【关键修改】拼接 Data URI 前缀
    # 注意：如果你的图是 png，就把 image/jpeg 改成 image/png，虽然大部分 API 对这个不敏感，但严谨一点更好
    base64_image_data = f"data:image/jpeg;base64,{raw_base64}"  # <--- 修改了这里
    
    print("转换成功，已添加前缀，开始调用 API...")

    # 3. 发送请求
    imagesResponse = client.images.generate(
        model="doubao-seedream-4-0-250828",
        prompt="把这张图变成赛博朋克风格", 
        size="2K",
        image=[base64_image_data], # <--- 这里传带前缀的字符串
        sequential_image_generation="auto",
        sequential_image_generation_options=SequentialImageGenerationOptions(max_images=3),
        response_format="url",
        watermark=False,
        guidance_scale=7.0,
    )

    for image in imagesResponse.data:
        print(f"生成成功! URL: {image.url}, Size: {image.size}")

except FileNotFoundError:
    print(f"错误：找不到文件 {local_image_path}，请检查路径。")
except Exception as e:
    print(f"发生错误: {e}")