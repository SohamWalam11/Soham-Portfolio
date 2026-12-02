import rclpy
from rclpy.node import Node


class Base(Node):
    def __init__(self):
        super().__init__("base")
        self.declare_parameter("max_linear_velocity", 0.5)
        self.declare_parameter("max_angular_velocity", 1.0)
        self.declare_parameter("max_accel", 1.0)
        self.declare_parameter("wheel_radius", 0.05)
        self.declare_parameter("controller_frequency", 20.0)
        self.declare_parameter("goal_tolerance", 0.1)
        self.declare_parameter("cmd_vel_timeout", 0.5)
        self.declare_parameter("odom_frame", "odom")


def main():
    rclpy.init()
    rclpy.spin(Base())
