# Oil Spill Detection Backend Setup

This document outlines the steps to set up the oil spill detection backend in Supabase.

## Database Setup

1. Run the migration to create oil spill tables:
   ```sql
   -- Copy the contents of supabase/migrations/20260415120000_add_oil_spill_tables.sql
   -- and run it in your Supabase SQL editor
   ```

2. The migration creates the following tables:
   - `oil_spill_detections` - Stores oil spill detection results
   - `oil_spill_predictions` - Stores future risk predictions
   - `disaster_recommendations` - Stores disaster management recommendations

## Environment Variables

Set the following environment variables in your Supabase project:

- `KAGGLE_USERNAME` - Your Kaggle username
- `KAGGLE_KEY` - Your Kaggle API key
- `OPENWEATHER_API_KEY` - OpenWeather API key

## Model Training

1. Install Python dependencies:
   ```bash
   pip install kaggle torch torchvision ultralytics scikit-learn pillow
   ```

2. Run the training script:
   ```bash
   python train_oil_spill_models.py
   ```

   This will:
   - Download datasets from Kaggle
   - Train a CNN classifier for oil spill detection
   - Train a YOLO model for object detection
   - Save models to `./models/` directory

3. Upload trained models to Supabase Storage or your preferred hosting service.

## Supabase Functions

1. Deploy the oil spill detection function:
   ```bash
   supabase functions deploy detect-oil-spill
   ```

2. Update the function to load your trained models instead of pre-trained ones.

## Frontend Integration

The frontend has been updated to include:
- Oil spill detection tab in WaterAnalysis page
- Disaster management recommendations in Predictions page
- Contact alerts for emergency services

## API Endpoints

- `POST /functions/v1/detect-oil-spill` - Detect oil spills in images
- `GET /rest/v1/disaster_recommendations` - Get disaster management recommendations

## Testing

1. Upload an image in the WaterAnalysis page under the "Oil Spill Detection" tab
2. The system will analyze the image using CNN and YOLO models
3. Results include detection confidence, spill area estimation, and disaster recommendations