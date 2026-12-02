from setuptools import setup
import os
from glob import glob

setup(
    name="demo_bot",
    version="0.1.0",
    packages=["demo_bot"],
    data_files=[
        ("share/ament_index/resource_index/packages", ["resource/demo_bot"]),
        ("share/demo_bot", ["package.xml"]),
        (os.path.join("share", "demo_bot", "launch"), glob("launch/*.py")),
        (os.path.join("share", "demo_bot", "config"), glob("config/*.yaml")),
    ],
    entry_points={
        "console_scripts": [
            "scanner = demo_bot.scanner:main",
            "planner = demo_bot.planner:main",
            "base = demo_bot.base:main",
        ],
    },
)
