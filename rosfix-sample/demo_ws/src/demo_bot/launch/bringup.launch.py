import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch_ros.actions import Node


def generate_launch_description():
    params = os.path.join(get_package_share_directory("demo_bot"), "config", "params.yaml")
    return LaunchDescription([
        Node(package="demo_bot", executable="scanner", name="scanner", parameters=[params]),
        Node(package="demo_bot", executable="planner", name="planner", parameters=[params],
             remappings=[("scan", "/scan")]),
        Node(package="demo_bot", executable="base", name="base", parameters=[params]),
    ])
