"""Interpolate complete GPT Image 2 poses into a transparent sprite atlas.

Run from the repository root with Python, Pillow, NumPy and opencv-python.
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ACTIONS = Path("src/assets/actions")
HEIGHT = 256
STEPS, COLUMNS = 12, 8


def load_pose(name, width):
    pose = Image.open(ACTIONS / f"{name}.webp").convert("RGBA")
    pose.thumbnail((width - 10, 235), Image.Resampling.LANCZOS)
    frame = Image.new("RGBA", (width, HEIGHT))
    frame.alpha_composite(pose, ((width - pose.width) // 2, 247 - pose.height))
    pixels = np.asarray(frame, dtype=np.float32) / 255
    pixels[:, :, :3] *= pixels[:, :, 3:]
    return pixels


def interpolate(first, last):
    def gray(frame):
        rgb = frame[:, :, :3] + (1 - frame[:, :, 3:]) * 0.17
        return cv2.cvtColor(np.uint8(rgb * 255), cv2.COLOR_RGB2GRAY)

    flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    a, b = gray(first), gray(last)
    forward = flow.calc(a, b, None)
    backward = flow.calc(b, a, None)
    y, x = np.indices(first.shape[:2], dtype=np.float32)

    def warp(frame, motion, weight):
        return cv2.remap(frame, x - motion[:, :, 0] * weight,
                         y - motion[:, :, 1] * weight, cv2.INTER_LINEAR)

    for index in range(STEPS):
        t = index / STEPS
        yield warp(first, forward, t) * (1 - t) + warp(last, backward, 1 - t) * t


def write_atlas(filename, width, poses):
    frames = [frame for a, b in zip(poses, poses[1:]) for frame in interpolate(a, b)]
    frames.append(poses[-1])
    rows = (len(frames) + COLUMNS - 1) // COLUMNS
    atlas = Image.new("RGBA", (COLUMNS * width, rows * HEIGHT))
    for index, frame in enumerate(frames):
        straight = frame.copy()
        straight[:, :, :3] /= np.maximum(straight[:, :, 3:], 1 / 255)
        tile = Image.fromarray(np.uint8(np.clip(straight * 255 + 0.5, 0, 255)))
        atlas.paste(tile, (index % COLUMNS * width, index // COLUMNS * HEIGHT))
    atlas.save(ACTIONS.parent / filename, quality=90, method=6)


def main():
    poses = [load_pose(f"pair-{name}", 320) for name in ("approach", "reach", "contact", "part")]
    write_atlas("handoff-motion.webp", 320, poses)
    for character in ("lulu", "lumei"):
        steps = [load_pose(f"{character}-step-{name}", 192) for name in ("a", "b")]
        write_atlas(f"{character}-walk.webp", 192, [*steps, steps[0]])


if __name__ == "__main__":
    main()
