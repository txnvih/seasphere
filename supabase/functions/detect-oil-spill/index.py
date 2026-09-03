import os
import json
import base64
import io
from PIL import Image
import torch
import torch.nn as nn
from torchvision import transforms, models
import numpy as np
from ultralytics import YOLO
from supabase import create_client, Client
import requests
from datetime import datetime
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)

# CORS headers
cors_headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

# Initialize models (lazy loading)
cnn_model = None
yolo_model = None

def load_models():
    global cnn_model, yolo_model
    try:
        if cnn_model is None:
            # Load pre-trained ResNet for oil spill classification
            cnn_model = models.resnet50(pretrained=True)
            cnn_model.fc = nn.Linear(cnn_model.fc.in_features, 2)  # Binary classification: oil_spill vs no_oil_spill
            # TODO: Load fine-tuned weights if available, e.g., torch.load('path/to/weights.pth')
            cnn_model.eval()
            logging.info("CNN model loaded successfully")
        
        if yolo_model is None:
            # Load YOLOv8 for object detection (use a custom model if trained)
            yolo_model = YOLO('yolov8n.pt')  # Replace with custom model path if available
            logging.info("YOLO model loaded successfully")
    except Exception as e:
        logging.error(f"Failed to load models: {str(e)}")
        raise

def preprocess_image(image_bytes):
    """Preprocess image for CNN classification"""
    try:
        image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
        ])
        return transform(image).unsqueeze(0)
    except Exception as e:
        logging.error(f"Image preprocessing failed: {str(e)}")
        raise

def classify_oil_spill(image_tensor):
    """Classify if image contains oil spill using CNN"""
    try:
        with torch.no_grad():
            outputs = cnn_model(image_tensor)
            probabilities = torch.softmax(outputs, dim=1)
            confidence, predicted = torch.max(probabilities, 1)
            return predicted.item() == 1, confidence.item()  # 1 = oil_spill
    except Exception as e:
        logging.error(f"CNN classification failed: {str(e)}")
        return False, 0.0

def detect_oil_spill_objects(image_bytes):
    """Detect oil spill objects using YOLO"""
    try:
        image = Image.open(io.BytesIO(image_bytes))
        results = yolo_model(image)
        
        detections = []
        for result in results:
            boxes = result.boxes
            for box in boxes:
                if box.conf.item() > 0.5:  # Confidence threshold
                    detections.append({
                        'type': 'oil_spill',
                        'confidence': box.conf.item(),
                        'bbox': box.xyxy.tolist()[0],
                        'severity': 'high' if box.conf.item() > 0.8 else 'moderate'
                    })
        return detections
    except Exception as e:
        logging.error(f"YOLO detection failed: {str(e)}")
        return []

def calculate_spill_area(detections, image_width, image_height):
    """Estimate spill area from detections (simplified calculation)"""
    if not detections:
        return 0.0
    
    total_area = 0
    for detection in detections:
        bbox = detection['bbox']
        width = bbox[2] - bbox[0]
        height = bbox[3] - bbox[1]
        area = (width * height) / (image_width * image_height)  # Normalized area
        total_area += area
    
    # Convert to approximate square kilometers (rough estimation)
    # Assuming satellite image covers ~100km² area
    return total_area * 100

def get_disaster_recommendations(incident_type, severity):
    """Get disaster management recommendations from database"""
    try:
        supabase_url = os.environ.get("SUPABASE_URL")
        supabase_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
        if not supabase_url or not supabase_key:
            logging.error("Supabase credentials missing")
            return None
        supabase: Client = create_client(supabase_url, supabase_key)
        
        response = supabase.table('disaster_recommendations').select('*').eq('incident_type', incident_type).eq('severity', severity).execute()
        
        if response.data:
            rec = response.data[0]
            return {
                'recommendations': rec['recommendations'],
                'contact_authorities': rec['contact_authorities'],
                'emergency_procedures': rec['emergency_procedures']
            }
        return None
    except Exception as e:
        logging.error(f"Failed to get recommendations: {str(e)}")
        return None

def main(req):
    if req.method == "OPTIONS":
        return {"statusCode": 200, "headers": cors_headers, "body": ""}
    
    try:
        # Load models on first request
        load_models()
        
        # Parse request
        body = json.loads(req.body)
        image_base64 = body.get('imageBase64')
        latitude = body.get('latitude')
        longitude = body.get('longitude')
        city_id = body.get('cityId')
        
        if not image_base64:
            return {
                "statusCode": 400,
                "headers": cors_headers,
                "body": json.dumps({"error": "No image provided"})
            }
        
        # Decode image
        image_bytes = base64.b64decode(image_base64)
        image = Image.open(io.BytesIO(image_bytes))
        image_width, image_height = image.size
        
        # CNN Classification
        image_tensor = preprocess_image(image_bytes)
        has_oil_spill, cnn_confidence = classify_oil_spill(image_tensor)
        
        # YOLO Object Detection
        detections = detect_oil_spill_objects(image_bytes)
        
        # Calculate spill metrics
        spill_area = calculate_spill_area(detections, image_width, image_height)
        overall_confidence = max(cnn_confidence, max([d['confidence'] for d in detections]) if detections else 0)
        
        # Determine severity (simplified)
        if overall_confidence > 0.9 or spill_area > 10:
            severity = 'critical'
        elif overall_confidence > 0.7 or spill_area > 1:
            severity = 'major'
        elif has_oil_spill or detections:
            severity = 'moderate'
        else:
            severity = 'minor'
        
        # Get disaster recommendations
        recommendations = get_disaster_recommendations('oil_spill', severity)
        
        # Prepare response
        result = {
            'hasOilSpill': has_oil_spill,
            'overallConfidence': overall_confidence,
            'severity': severity,
            'spillArea': spill_area,
            'detections': detections,
            'modelUsed': 'cnn_yolo_hybrid',
            'recommendations': recommendations,
            'timestamp': datetime.utcnow().isoformat()
        }
        
        # Save to database if coordinates provided
        if latitude and longitude:
            supabase_url = os.environ.get("SUPABASE_URL")
            supabase_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
            if supabase_url and supabase_key:
                supabase: Client = create_client(supabase_url, supabase_key)
                
                detection_data = {
                    'city_id': city_id,
                    'latitude': latitude,
                    'longitude': longitude,
                    'confidence': overall_confidence,
                    'spill_area': spill_area,
                    'severity': severity,
                    'model_used': 'cnn_yolo_hybrid'
                }
                
                supabase.table('oil_spill_detections').insert(detection_data).execute()
        
        return {
            "statusCode": 200,
            "headers": cors_headers,
            "body": json.dumps(result)
        }
    
    except Exception as e:
        logging.error(f"Main function error: {str(e)}")
        return {
            "statusCode": 500,
            "headers": cors_headers,
            "body": json.dumps({"error": str(e)})
        }