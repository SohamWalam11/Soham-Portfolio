import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from nav_msgs.msg import Odometry


class Base(Node):
    def __init__(self):
        super().__init__("base")
        self.declare_parameter("wheel_radius", 0.05)
        self.cmd_sub = self.create_subscription(Twist, "cmd_vel", self.on_cmd, 10)
        self.odom_pub = self.create_publisher(Odometry, "odom", 10)

    def on_cmd(self, msg):
        pass


def main():
    rclpy.init()
    rclpy.spin(Base())
