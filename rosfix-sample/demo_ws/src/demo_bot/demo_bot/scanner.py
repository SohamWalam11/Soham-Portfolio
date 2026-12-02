import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, ReliabilityPolicy
from sensor_msgs.msg import LaserScan


class Scanner(Node):
    def __init__(self):
        super().__init__("scanner")
        self.declare_parameter("scan_rate", 10.0)
        self.declare_parameter("frame_id", "laser")
        qos = QoSProfile(depth=10, reliability=ReliabilityPolicy.BEST_EFFORT)
        self.pub = self.create_publisher(LaserScan, "scan", qos)


def main():
    rclpy.init()
    rclpy.spin(Scanner())
