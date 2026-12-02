from setuptools import setup
import os
from glob import glob

setup(
    name="drive",
    version="0.1.0",
    packages=["drive"],
    data_files=[
        ("share/ament_index/resource_index/packages", ["resource/drive"]),
        ("share/drive", ["package.xml"]),
        (os.path.join("share", "drive", "launch"), glob("launch/*.py")),
        (os.path.join("share", "drive", "config"), glob("config/*.yaml")),
    ],
    entry_points={
        "console_scripts": [
            "base = drive.base:main",
        ],
    },
)
