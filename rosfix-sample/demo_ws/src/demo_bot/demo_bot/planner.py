import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, ReliabilityPolicy
from geometry_msgs.msg import Twist
from nav_msgs.msg import Odometry
from sensor_msgs.msg import LaserScan


class Planner(Node):
    def __init__(self):
        super().__init__("planner")
        self.declare_parameter("max_speed", 0.5)
        self.declare_parameter("goal_tolerance", 0.1)
        qos = QoSProfile(depth=10, reliability=ReliabilityPolicy.RELIABLE)
        self.scan_sub = self.create_subscription(LaserScan, "scan", self.on_scan, qos)
        self.odom_sub = self.create_subscription(Odometry, "odom", self.on_odom, 10)
        self.cmd_pub = self.create_publisher(Twist, "cmd_vel", 10)

    def on_scan(self, msg):
        pass

    def on_odom(self, msg):
        pass


def main():
    rclpy.init()
    rclpy.spin(Planner())
