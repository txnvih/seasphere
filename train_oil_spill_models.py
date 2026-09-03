#!/usr/bin/env python3
"""
Oil Spill Detection Model Training Script
Trains CNN classifier and YOLO object detector for marine oil spill detection
"""

import os
import kaggle
import zipfile
import pandas as pd
import numpy as np
from PIL import Image
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms, models
import torch.optim as optim
from sklearn.model_selection import train_test_split
from ultralytics import YOLO
import shutil
from pathlib import Path

# Kaggle API setup
os.environ['KAGGLE_USERNAME'] = 'txnvih'  
os.environ['KAGGLE_KEY'] = 'KGAT_44690db5501e179b33ac98dd4414f1ce'

def download_datasets():
    """Download oil spill datasets from Kaggle"""
    print("Downloading datasets...")

    # Dataset 1: Marine Oil Spill Detection
    kaggle.api.competition_download_files('marine-oil-spill-detection', path='./data/dataset1', unzip=True)

    # Dataset 2: Oil Spill Detection
    kaggle.api.dataset_download_files('sudhanshu2198/oil-spill-detection', path='./data/dataset2', unzip=True)

    print("Datasets downloaded successfully")

def prepare_image_dataset():
    """Prepare image dataset for CNN training"""
    print("Preparing image dataset...")

    data_dir = Path('./data/dataset1')
    images = []
    labels = []

    # Process oil_spill images
    oil_spill_dir = data_dir / 'oil_spill'
    if oil_spill_dir.exists():
        for img_path in oil_spill_dir.glob('*'):
            if img_path.suffix.lower() in ['.jpg', '.jpeg', '.png']:
                images.append(str(img_path))
                labels.append(1)  # oil_spill

    # Process no_oil_spill images
    no_oil_dir = data_dir / 'no_oil_spill'
    if no_oil_dir.exists():
        for img_path in no_oil_dir.glob('*'):
            if img_path.suffix.lower() in ['.jpg', '.jpeg', '.png']:
                images.append(str(img_path))
                labels.append(0)  # no_oil_spill

    return images, labels

class OilSpillDataset(Dataset):
    def __init__(self, image_paths, labels, transform=None):
        self.image_paths = image_paths
        self.labels = labels
        self.transform = transform

    def __len__(self):
        return len(self.image_paths)

    def __getitem__(self, idx):
        image = Image.open(self.image_paths[idx]).convert('RGB')
        label = self.labels[idx]

        if self.transform:
            image = self.transform(image)

        return image, label

def train_cnn_model(images, labels):
    """Train CNN classifier for oil spill detection"""
    print("Training CNN model...")

    # Split data
    train_images, val_images, train_labels, val_labels = train_test_split(
        images, labels, test_size=0.2, random_state=42, stratify=labels
    )

    # Data transforms
    train_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(15),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    val_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    # Create datasets
    train_dataset = OilSpillDataset(train_images, train_labels, train_transform)
    val_dataset = OilSpillDataset(val_images, val_labels, val_transform)

    train_loader = DataLoader(train_dataset, batch_size=32, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=32, shuffle=False)

    # Model
    model = models.resnet50(pretrained=True)
    num_features = model.fc.in_features
    model.fc = nn.Linear(num_features, 2)  # Binary classification

    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    model = model.to(device)

    # Loss and optimizer
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001)

    # Training loop
    num_epochs = 10
    best_accuracy = 0

    for epoch in range(num_epochs):
        model.train()
        train_loss = 0
        correct = 0
        total = 0

        for images_batch, labels_batch in train_loader:
            images_batch, labels_batch = images_batch.to(device), labels_batch.to(device)

            optimizer.zero_grad()
            outputs = model(images_batch)
            loss = criterion(outputs, labels_batch)
            loss.backward()
            optimizer.step()

            train_loss += loss.item()
            _, predicted = outputs.max(1)
            total += labels_batch.size(0)
            correct += predicted.eq(labels_batch).sum().item()

        train_accuracy = 100 * correct / total

        # Validation
        model.eval()
        val_correct = 0
        val_total = 0

        with torch.no_grad():
            for images_batch, labels_batch in val_loader:
                images_batch, labels_batch = images_batch.to(device), labels_batch.to(device)
                outputs = model(images_batch)
                _, predicted = outputs.max(1)
                val_total += labels_batch.size(0)
                val_correct += predicted.eq(labels_batch).sum().item()

        val_accuracy = 100 * val_correct / val_total

        print(f'Epoch {epoch+1}/{num_epochs}: Train Loss: {train_loss/len(train_loader):.4f}, Train Acc: {train_accuracy:.2f}%, Val Acc: {val_accuracy:.2f}%')

        if val_accuracy > best_accuracy:
            best_accuracy = val_accuracy
            torch.save(model.state_dict(), './models/cnn_oil_spill.pth')

    print("CNN training completed")

def prepare_yolo_dataset():
    """Prepare dataset for YOLO training"""
    print("Preparing YOLO dataset...")

    # Create YOLO dataset structure
    yolo_data_dir = Path('./data/yolo_dataset')
    yolo_data_dir.mkdir(exist_ok=True)

    # Create images and labels directories
    (yolo_data_dir / 'images' / 'train').mkdir(parents=True, exist_ok=True)
    (yolo_data_dir / 'images' / 'val').mkdir(parents=True, exist_ok=True)
    (yolo_data_dir / 'labels' / 'train').mkdir(parents=True, exist_ok=True)
    (yolo_data_dir / 'labels' / 'val').mkdir(parents=True, exist_ok=True)

    # For now, we'll use the images as-is and assume oil spills are the entire image
    # In a real scenario, you'd need annotated bounding boxes
    data_dir = Path('./data/dataset1')
    oil_spill_dir = data_dir / 'oil_spill'

    if oil_spill_dir.exists():
        images = list(oil_spill_dir.glob('*'))
        train_images, val_images = train_test_split(images, test_size=0.2, random_state=42)

        # Copy images
        for img in train_images:
            shutil.copy(img, yolo_data_dir / 'images' / 'train' / img.name)
            # Create label file (assuming full image is oil spill for demo)
            label_file = yolo_data_dir / 'labels' / 'train' / (img.stem + '.txt')
            with open(label_file, 'w') as f:
                f.write('0 0.5 0.5 1.0 1.0\n')  # class x_center y_center width height

        for img in val_images:
            shutil.copy(img, yolo_data_dir / 'images' / 'val' / img.name)
            label_file = yolo_data_dir / 'labels' / 'val' / (img.stem + '.txt')
            with open(label_file, 'w') as f:
                f.write('0 0.5 0.5 1.0 1.0\n')

def train_yolo_model():
    """Train YOLO model for oil spill detection"""
    print("Training YOLO model...")

    # Create data.yaml for YOLO
    data_yaml = """
train: ./data/yolo_dataset/images/train
val: ./data/yolo_dataset/images/val

nc: 1
names: ['oil_spill']
"""

    with open('./data/yolo_dataset/data.yaml', 'w') as f:
        f.write(data_yaml)

    # Train YOLO model
    model = YOLO('yolov8n.pt')  # Load pre-trained model
    model.train(
        data='./data/yolo_dataset/data.yaml',
        epochs=50,
        imgsz=640,
        batch=16,
        name='oil_spill_detection'
    )

    # Save the trained model
    model.save('./models/yolo_oil_spill.pt')

    print("YOLO training completed")

def main():
    """Main training pipeline"""
    print("Starting oil spill detection model training...")

    # Create directories
    os.makedirs('./data', exist_ok=True)
    os.makedirs('./models', exist_ok=True)

    # Download datasets
    download_datasets()

    # Prepare and train CNN
    images, labels = prepare_image_dataset()
    if images:
        train_cnn_model(images, labels)

    # Prepare and train YOLO
    prepare_yolo_dataset()
    train_yolo_model()

    print("Training completed! Models saved in ./models/")

if __name__ == '__main__':
    main()