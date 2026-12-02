// Real output recorded from rosfix 0.2.4 on the sample workspaces in rosfix-sample/.
// To refresh, re-run the commands below in rosfix-sample/demo_ws (and assist_ws for the ranker)
// and regenerate this file. Do not edit by hand: the site presents this as genuine output.

export const rosfixDemo = {
  "recordedWith": "rosfix 0.2.4",
  "command": "rosfix check src --no-ros",
  "files": [
    {
      "path": "demo_bot/config/params.yaml",
      "content": "scanner:\n  ros__parameters:\n    scan_rate: 20\n    frame_id: laser_link\nplanner:\n  ros__parameters:\n    max_sped: 0.8\n    goal_tolerance: 0.2\nbase:\n  ros__parameters:\n    wheel_radius: 0.05\n"
    },
    {
      "path": "demo_bot/demo_bot/planner.py",
      "content": "import rclpy\nfrom rclpy.node import Node\nfrom rclpy.qos import QoSProfile, ReliabilityPolicy\nfrom geometry_msgs.msg import Twist\nfrom nav_msgs.msg import Odometry\nfrom sensor_msgs.msg import LaserScan\n\n\nclass Planner(Node):\n    def __init__(self):\n        super().__init__(\"planner\")\n        self.declare_parameter(\"max_speed\", 0.5)\n        self.declare_parameter(\"goal_tolerance\", 0.1)\n        qos = QoSProfile(depth=10, reliability=ReliabilityPolicy.RELIABLE)\n        self.scan_sub = self.create_subscription(LaserScan, \"scan\", self.on_scan, qos)\n        self.odom_sub = self.create_subscription(Odometry, \"odom\", self.on_odom, 10)\n        self.cmd_pub = self.create_publisher(Twist, \"cmd_vel\", 10)\n\n    def on_scan(self, msg):\n        pass\n\n    def on_odom(self, msg):\n        pass\n\n\ndef main():\n    rclpy.init()\n    rclpy.spin(Planner())\n"
    },
    {
      "path": "demo_bot/demo_bot/scanner.py",
      "content": "import rclpy\nfrom rclpy.node import Node\nfrom rclpy.qos import QoSProfile, ReliabilityPolicy\nfrom sensor_msgs.msg import LaserScan\n\n\nclass Scanner(Node):\n    def __init__(self):\n        super().__init__(\"scanner\")\n        self.declare_parameter(\"scan_rate\", 10.0)\n        self.declare_parameter(\"frame_id\", \"laser\")\n        qos = QoSProfile(depth=10, reliability=ReliabilityPolicy.BEST_EFFORT)\n        self.pub = self.create_publisher(LaserScan, \"scan\", qos)\n\n\ndef main():\n    rclpy.init()\n    rclpy.spin(Scanner())\n"
    },
    {
      "path": "demo_bot/demo_bot/base.py",
      "content": "import rclpy\nfrom rclpy.node import Node\nfrom geometry_msgs.msg import Twist\nfrom nav_msgs.msg import Odometry\n\n\nclass Base(Node):\n    def __init__(self):\n        super().__init__(\"base\")\n        self.declare_parameter(\"wheel_radius\", 0.05)\n        self.cmd_sub = self.create_subscription(Twist, \"cmd_vel\", self.on_cmd, 10)\n        self.odom_pub = self.create_publisher(Odometry, \"odom\", 10)\n\n    def on_cmd(self, msg):\n        pass\n\n\ndef main():\n    rclpy.init()\n    rclpy.spin(Base())\n"
    },
    {
      "path": "demo_bot/launch/bringup.launch.py",
      "content": "import os\nfrom ament_index_python.packages import get_package_share_directory\nfrom launch import LaunchDescription\nfrom launch_ros.actions import Node\n\n\ndef generate_launch_description():\n    params = os.path.join(get_package_share_directory(\"demo_bot\"), \"config\", \"params.yaml\")\n    return LaunchDescription([\n        Node(package=\"demo_bot\", executable=\"scanner\", name=\"scanner\", parameters=[params]),\n        Node(package=\"demo_bot\", executable=\"planner\", name=\"planner\", parameters=[params],\n             remappings=[(\"scan\", \"/scan\")]),\n        Node(package=\"demo_bot\", executable=\"base\", name=\"base\", parameters=[params]),\n    ])\n"
    },
    {
      "path": "demo_bot/setup.py",
      "content": "from setuptools import setup\nimport os\nfrom glob import glob\n\nsetup(\n    name=\"demo_bot\",\n    version=\"0.1.0\",\n    packages=[\"demo_bot\"],\n    data_files=[\n        (\"share/ament_index/resource_index/packages\", [\"resource/demo_bot\"]),\n        (\"share/demo_bot\", [\"package.xml\"]),\n        (os.path.join(\"share\", \"demo_bot\", \"launch\"), glob(\"launch/*.py\")),\n        (os.path.join(\"share\", \"demo_bot\", \"config\"), glob(\"config/*.yaml\")),\n    ],\n    entry_points={\n        \"console_scripts\": [\n            \"scanner = demo_bot.scanner:main\",\n            \"planner = demo_bot.planner:main\",\n            \"base = demo_bot.base:main\",\n        ],\n    },\n)\n"
    }
  ],
  "findings": [
    {
      "rule": "P004",
      "severity": "error",
      "file": "demo_bot/config/params.yaml",
      "line": 3,
      "message": "`scan_rate` is declared as double by node `/scanner` but set to integer here; the node will throw at startup",
      "note": "demo_bot/demo_bot/scanner.py:10:9: declared as double here",
      "fix": "Write `20.0`",
      "auto": true
    },
    {
      "rule": "P003",
      "severity": "warning",
      "file": "demo_bot/config/params.yaml",
      "line": 7,
      "message": "`max_sped` is not declared by node `/planner` (class `Planner` in demo_bot/demo_bot/planner.py), so this value is silently ignored",
      "note": "demo_bot/launch/bringup.launch.py:11:9: node launched here",
      "help": "Did you mean `max_speed`?",
      "fix": "Rename `max_sped` to `max_speed`",
      "auto": true
    },
    {
      "rule": "Q001",
      "severity": "error",
      "file": "demo_bot/demo_bot/planner.py",
      "line": 15,
      "message": "`/planner` on `/scan`: subscription requests RELIABLE (QoSProfile(depth=10, reliability=ReliabilityPolicy.RELIABLE)) but publisher `/scanner` offers BEST_EFFORT — no messages will be delivered",
      "note": "demo_bot/demo_bot/scanner.py:13:20: publisher `/scanner`: QoSProfile(depth=10, reliability=ReliabilityPolicy.BEST_EFFORT)"
    },
    {
      "rule": "L003",
      "severity": "error",
      "file": "demo_bot/setup.py",
      "line": 16,
      "message": "package `demo_bot` has console scripts but no setup.cfg; they will be installed to `bin/` where ros2 cannot find them",
      "help": "Create `demo_bot/setup.cfg` containing:\n[develop]\nscript_dir=$base/lib/demo_bot\n[install]\ninstall_scripts=$base/lib/demo_bot"
    }
  ],
  "summary": "rosfix: 3 error(s), 1 warning(s), 0 info — 1 packages, 5 files analysed (1 launch graphs, 3 nodes) in 40 ms",
  "diff": "--- a/demo_bot/config/params.yaml\n+++ b/demo_bot/config/params.yaml\n@@ -1,10 +1,10 @@\n scanner:\n   ros__parameters:\n-    scan_rate: 20\n+    scan_rate: 20.0\n     frame_id: laser_link\n planner:\n   ros__parameters:\n-    max_sped: 0.8\n+    max_speed: 0.8\n     goal_tolerance: 0.2\n base:\n   ros__parameters:",
  "graph": {
    "file": "demo_bot/launch/bringup.launch.py",
    "nodes": [
      {
        "id": 0,
        "name": "/scanner",
        "executable": "demo_bot/scanner"
      },
      {
        "id": 1,
        "name": "/planner",
        "executable": "demo_bot/planner"
      },
      {
        "id": 2,
        "name": "/base",
        "executable": "demo_bot/base"
      }
    ],
    "topics": [
      {
        "name": "/cmd_vel",
        "publishers": [
          1
        ],
        "subscribers": [
          2
        ],
        "type": "Twist"
      },
      {
        "name": "/odom",
        "publishers": [
          2
        ],
        "subscribers": [
          1
        ],
        "type": "Odometry"
      },
      {
        "name": "/scan",
        "publishers": [
          0
        ],
        "subscribers": [
          1
        ],
        "type": "LaserScan"
      }
    ]
  },
  "ranker": {
    "command": "rosfix check src --no-ros --assist",
    "declared": [
      "max_linear_velocity",
      "max_angular_velocity",
      "max_accel",
      "wheel_radius",
      "controller_frequency",
      "goal_tolerance",
      "cmd_vel_timeout",
      "odom_frame"
    ],
    "puzzles": [
      {
        "wrong": "max_lin_vel",
        "pick": "max_linear_velocity",
        "confidence": 86,
        "lexical": null
      },
      {
        "wrong": "ctrl_freq",
        "pick": "controller_frequency",
        "confidence": 77,
        "lexical": null
      },
      {
        "wrong": "goal_tol",
        "pick": "goal_tolerance",
        "confidence": 74,
        "lexical": null
      }
    ]
  }
} as const;
