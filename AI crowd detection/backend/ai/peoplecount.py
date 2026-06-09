# people_count.py
import sys
from ultralytics import YOLO
import cv2

# Get video path from arguments
video_path = sys.argv[1]

# Load YOLOv8 model (use yolov8n.pt for speed, yolov8l.pt for accuracy)
model = YOLO("yolov8n.pt")  # put your .pt file in project

# Open video
cap = cv2.VideoCapture(video_path)
if not cap.isOpened():
    print("0")  # Cannot read video
    sys.exit()

total_people = 0
frame_count = 0
sample_rate = 5  # process every 5th frame to speed up

while True:
    ret, frame = cap.read()
    if not ret:
        break
    frame_count += 1
    if frame_count % sample_rate != 0:
        continue

    results = model(frame, conf=0.3)  # lower conf to detect more people
    for r in results:
        # r.boxes.data format: [x1, y1, x2, y2, score, class]
        people_count = sum(1 for box in r.boxes.data if int(box[5]) == 0)
        total_people += people_count

cap.release()

# Average over frames
if frame_count == 0:
    print("0")
else:
    average_people = total_people // (frame_count // sample_rate)
    print(average_people)