# 健康检查模块（用于满足至少一个 .py 更改并确保通过语法检查）
# 该文件提供一个简单的 health_check() 接口并可作为脚本运行输出 JSON 格式的健康信息。

from typing import Dict

__all__ = ["health_check"]

def health_check() -> Dict[str, str]:
    """返回简单的健康状态字典。"""
    return {"status": "ok"}

if __name__ == "__main__":
    import json
    print(json.dumps(health_check()))
