# # backend/ai/people_count_debug.py
# import sys
# import os
# import cv2
# from ultralytics import YOLO

# if len(sys.argv) < 2:
#     print("0")
#     sys.exit(0)

# video_path = sys.argv[1]
# model = YOLO("yolov8n.pt")  # change to yolov8m.pt for more accuracy

# cap = cv2.VideoCapture(video_path)
# if not cap.isOpened():
#     print("0")
#     sys.exit(0)

# # Prepare output
# dirname, filename = os.path.split(video_path)
# out_name = os.path.join(dirname, f"annotated_{filename}")
# fourcc = cv2.VideoWriter_fourcc(*"mp4v")
# fps = cap.get(cv2.CAP_PROP_FPS) or 25
# w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
# h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
# out = cv2.VideoWriter(out_name, fourcc, fps, (w, h))

# frame_skip = 3        # process every 3rd frame (reduce for more accuracy)
# conf_threshold = 0.25 # lower -> detect smaller/weaker boxes
# max_people = 0
# frame_index = 0

# while True:
#     ret, frame = cap.read()
#     if not ret:
#         break
#     frame_index += 1
#     if frame_index % frame_skip != 0:
#         out.write(frame)  # still write original frame
#         continue

#     results = model(frame, imgsz=640, conf=conf_threshold, verbose=False)
#     detections = results[0].boxes  # Boxes object
#     people_in_frame = 0

#     # draw boxes for person class only
#     if detections is not None and len(detections) > 0:
#         for box in detections:
#             cls = int(box.cls[0])
#             conf = float(box.conf[0]) if hasattr(box, "conf") else float(box[4])
#             if cls != 0:
#                 continue
#             people_in_frame += 1
#             xyxy = box.xyxy[0].astype(int)  # [x1,y1,x2,y2]
#             x1, y1, x2, y2 = int(xyxy[0]), int(xyxy[1]), int(xyxy[2]), int(xyxy[3])
#             cv2.rectangle(frame, (x1, y1), (x2, y2), (0,255,0), 2)
#             cv2.putText(frame, f"person {conf:.2f}", (x1, y1-6), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0,255,0), 1)

#     max_people = max(max_people, people_in_frame)
#     # overlay count on frame
#     cv2.rectangle(frame, (0,0), (220,40), (0,0,0), -1)
#     status_text = f"Frame:{frame_index} Count:{people_in_frame} Max:{max_people}"
#     cv2.putText(frame, status_text, (8,28), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (255,255,255), 2)
#     out.write(frame)

# cap.release()
# out.release()

# # print only the number for Node.js
# print(max_people)
# # Also print output file path to stderr for debugging if needed
# sys.stderr.write(f"ANNOTATED_VIDEO={out_name}\n")

import sys
import cv2
import json
from ultralytics import YOLO

# -----------------------------
# Validate input
# -----------------------------
if len(sys.argv) < 2:
    print(json.dumps({"error":"No video path"}))
    sys.exit(0)

video_path = sys.argv[1]

# -----------------------------
# Load YOLO model
# -----------------------------
model = YOLO("yolov8n.pt")

# -----------------------------
# Open video
# -----------------------------
cap = cv2.VideoCapture(video_path)
if not cap.isOpened():
    print(json.dumps({"error":"Video open failed"}))
    sys.exit(0)

# -----------------------------
# Get frame dimensions
# -----------------------------
w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
area = w * h

frame_skip = 3
frame_index = 0
max_people = 0
total_frames = 0

# -----------------------------
# Process frames
# -----------------------------
while True:
    ret, frame = cap.read()
    if not ret:
        break

    total_frames += 1
    frame_index += 1

    if frame_index % frame_skip != 0:
        continue

    results = model(frame, conf=0.25, verbose=False)
    boxes = results[0].boxes

    people = 0
    if boxes is not None:
        for box in boxes:
            if int(box.cls[0]) == 0:  # person class
                people += 1

    max_people = max(max_people, people)

cap.release()

# -----------------------------
# Density calculation
# -----------------------------
density = max_people / area

def crowd_status(d):
    if d < 0.00002:
        return "Low"
    elif d < 0.00005:
        return "Medium"
    else:
        return "Overcrowded"

status = crowd_status(density)

# -----------------------------
# Final output
# -----------------------------
output = {
    "count": max_people,
    "density": density,
    "status": status,
    "alert": True if status == "Overcrowded" else False,
    "frames_processed": total_frames
}

print(json.dumps(output))